package com.medassist.controller;

import com.medassist.model.CheckupLog;
import com.medassist.model.Patient;
import com.medassist.model.TriageLevel;
import com.medassist.repository.CheckupLogRepository;
import com.medassist.repository.PatientRepository;
import com.medassist.twilio.TwilioActionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/patients")
@CrossOrigin(origins = "http://localhost:5173")
public class PatientController {

    private final PatientRepository patientRepository;
    private final CheckupLogRepository checkupLogRepository;
    private final TwilioActionService twilioActionService;

    public PatientController(
            PatientRepository patientRepository,
            CheckupLogRepository checkupLogRepository,
            TwilioActionService twilioActionService
    ) {
        this.patientRepository = patientRepository;
        this.checkupLogRepository = checkupLogRepository;
        this.twilioActionService = twilioActionService;
    }

    @GetMapping
    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Patient> getPatientById(@PathVariable UUID id) {
        return patientRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Patient createPatient(@RequestBody Patient patient) {
        return patientRepository.save(patient);
    }

    @GetMapping("/{id}/logs")
    public ResponseEntity<List<CheckupLog>> getPatientLogs(@PathVariable UUID id) {
        if (!patientRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(checkupLogRepository.findByPatientIdOrderByLoggedAtDesc(id));
    }

    @PostMapping("/{id}/call")
    public ResponseEntity<?> triggerOutboundCall(
            @PathVariable UUID id,
            @RequestParam String webhookBaseUrl
    ) {
            return patientRepository.findById(id).map(patient -> {
            String callSid = twilioActionService.makeOutboundCheckupCall(
                    patient.getPhoneNumber(),
                    webhookBaseUrl
            );
            return ResponseEntity.ok(Map.of(
                    "status", "INITIATED",
                    "callSid", callSid,
                    "patient", patient.getFullName()
            ));
        }).orElse(ResponseEntity.notFound().build());
    }

    

    @PostMapping("/{id}/simulate-checkup")
    public ResponseEntity<CheckupLog> simulateCheckup(@PathVariable UUID id) {
        return patientRepository.findById(id).map(patient -> {
            int pain = 2 + (int) (Math.random() * 8); // 2 to 9
            boolean fever = pain >= 7;
            TriageLevel level = pain >= 7 ? TriageLevel.RED
                    : pain >= 5 ? TriageLevel.YELLOW
                    : TriageLevel.GREEN;

            CheckupLog log = new CheckupLog();
            log.setPatient(patient);
            log.setDirection("OUTBOUND");
            log.setPainLevel(pain);
            log.setHasFever(fever);
            log.setTriageLevel(level);
            log.setAiSummary(
                    level == TriageLevel.RED
                            ? "Simulated: Severe pain (" + pain + "/10) and fever detected. Escalated for physician review."
                            : level == TriageLevel.YELLOW
                            ? "Simulated: Moderate pain (" + pain + "/10) reported. Recommend close monitoring."
                            : "Simulated: Recovery progressing smoothly with mild pain (" + pain + "/10)."
            );
            log.setTwilioCallSid("SM_SIM_" + System.currentTimeMillis());
            log.setLoggedAt(LocalDateTime.now());

            CheckupLog saved = checkupLogRepository.save(log);

            patient.setCurrentStatus(level);
            patientRepository.save(patient);

            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
public ResponseEntity<Patient> updatePatient(
        @PathVariable UUID id,
        @RequestBody Patient updatedDetails) {
    return patientRepository.findById(id)
        .map(patient -> {
            patient.setFullName(updatedDetails.getFullName());
            patient.setPhoneNumber(updatedDetails.getPhoneNumber());
            patient.setProcedureType(updatedDetails.getProcedureType());
            patient.setSurgeryDate(updatedDetails.getSurgeryDate());
            if (updatedDetails.getCurrentStatus() != null) {
                patient.setCurrentStatus(updatedDetails.getCurrentStatus());
            }
            return ResponseEntity.ok(patientRepository.save(patient));
        })
        .orElse(ResponseEntity.notFound().build());
}

@DeleteMapping("/{id}")
public ResponseEntity<Void> deletePatient(@PathVariable UUID id) {
    if (!patientRepository.existsById(id)) {
        return ResponseEntity.notFound().build();
    }
    patientRepository.deleteById(id);
    return ResponseEntity.noContent().build();
}
}