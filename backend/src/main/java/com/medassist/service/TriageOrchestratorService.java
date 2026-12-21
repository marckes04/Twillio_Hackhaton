package com.medassist.service;

import com.medassist.model.*;
import com.medassist.repository.CheckupLogRepository;
import com.medassist.repository.MedicationPlanRepository;
import com.medassist.repository.PatientRepository;
import com.medassist.twilio.TwilioActionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class TriageOrchestratorService {

    private static final String REDIS_KEY_PREFIX = "call:session:";

    private final RedisTemplate<String, CallSession> redisTemplate;
    private final PatientRepository patientRepository;
    private final MedicationPlanRepository medicationPlanRepository;
    private final CheckupLogRepository checkupLogRepository;
    private final GeminiService geminiService;
    private final TwilioActionService twilioActionService;

    public CallSession initializeSession(String callSid, String patientPhoneNumber) {
        Patient patient = patientRepository.findByPhoneNumber(patientPhoneNumber).orElse(null);

        CallSession session = CallSession.builder()
                .callSid(callSid)
                .patientId(patient != null ? patient.getId() : null)
                .patientName(patient != null ? patient.getFullName() : "Guest Patient")
                .phoneNumber(patientPhoneNumber)
                .procedureType(patient != null ? patient.getProcedureType() : "Unknown procedure")
                .currentTriage(patient != null ? patient.getCurrentStatus() : TriageLevel.GREEN)
                .build();

        redisTemplate.opsForValue().set(REDIS_KEY_PREFIX + callSid, session, Duration.ofHours(2));
        log.info("Initialized Redis CallSession for callSid={}, patient={}", callSid, session.getPatientName());
        return session;
    }

    public String handlePatientPrompt(String callSid, String voicePrompt) {
        CallSession session = redisTemplate.opsForValue().get(REDIS_KEY_PREFIX + callSid);
        if (session == null) {
            log.warn("No Redis session found for callSid={}, creating temporary session", callSid);
            session = CallSession.builder()
                    .callSid(callSid)
                    .patientName("Guest Patient")
                    .procedureType("Post-operative recovery")
                    .build();
        }

        String medicationContext = buildMedicationContext(session);
        String systemPrompt = buildSystemPrompt(session, medicationContext);

        GeminiService.TriageDecision decision = geminiService.analyzeUtterance(
                systemPrompt,
                session.getConversationHistory(),
                voicePrompt
        );

        // Update Redis conversation history
        session.getConversationHistory().add("Patient: " + voicePrompt);
        session.getConversationHistory().add("Assistant: " + decision.reply());
        session.setCurrentTriage(decision.triageLevel());
        redisTemplate.opsForValue().set(REDIS_KEY_PREFIX + callSid, session, Duration.ofHours(2));

        // Persist CheckupLog and update Patient status in PostgreSQL
        persistTriageOutcome(session, decision);

        // Execute Twilio side effects based on triage level
        if (decision.triageLevel() == TriageLevel.RED) {
            twilioActionService.sendDoctorRedAlert(session.getPatientName(), decision.summary());
        } else if (decision.patientSmsText() != null && session.getPhoneNumber() != null) {
            twilioActionService.sendPatientSms(session.getPhoneNumber(), decision.patientSmsText());
        }

        return decision.reply();
    }

    public void cleanupSession(String callSid) {
        redisTemplate.delete(REDIS_KEY_PREFIX + callSid);
    }

    private String buildMedicationContext(CallSession session) {
        if (session.getPatientId() == null) {
            return "No medication plan found in database.";
        }
        List<MedicationPlan> plans = medicationPlanRepository.findByPatientId(session.getPatientId());
        if (plans.isEmpty()) {
            return "No active medications on file.";
        }
        return plans.stream()
                .map(m -> String.format("- %s: %s, %s (%s)",
                        m.getMedicationName(), m.getDosage(), m.getFrequency(),
                        m.getSpecialInstructions() != null ? m.getSpecialInstructions() : "none"))
                .collect(Collectors.joining("\n"));
    }

    private String buildSystemPrompt(CallSession session, String medicationContext) {
        return """
                You are a calm, concise post-operative medical triage voice assistant.
                Patient: %s | Procedure: %s
                Prescribed Medication Plan (ONLY reference what is listed here; never invent dosages):
                %s

                Rules:
                - Keep 'reply' under 2 short spoken sentences (no markdown or bullet points).
                - Classify 'triageLevel' as GREEN (stable), YELLOW (mild concern or medication reminder needed), or RED (fever >= 38.5C/101.3F, severe pain >= 8/10, heavy bleeding, chest pain, or shortness of breath).
                - Respond ONLY with valid JSON matching this schema:
                {
                  "reply": "spoken response to patient",
                  "triageLevel": "GREEN | YELLOW | RED",
                  "painLevel": 1-10 or null,
                  "hasFever": true/false/null,
                  "summary": "short clinical note for the dashboard",
                  "patientSmsText": "optional short SMS reminder if helpful, else null"
                }
                """.formatted(session.getPatientName(), session.getProcedureType(), medicationContext);
    }

    private void persistTriageOutcome(CallSession session, GeminiService.TriageDecision decision) {
        if (session.getPatientId() == null) {
            return;
        }
        patientRepository.findById(session.getPatientId()).ifPresent(patient -> {
            patient.setCurrentStatus(decision.triageLevel());
            patientRepository.save(patient);

            CheckupLog logEntry = CheckupLog.builder()
                    .patient(patient)
                    .twilioCallSid(session.getCallSid())
                    .direction("VOICE")
                    .painLevel(decision.painLevel())
                    .hasFever(decision.hasFever())
                    .triageLevel(decision.triageLevel())
                    .aiSummary(decision.summary())
                    .build();
            checkupLogRepository.save(logEntry);
        });
    }
}