package com.medassist.controller;

import com.medassist.model.CheckupLog;
import com.medassist.model.Patient;
import com.medassist.repository.CheckupLogRepository;
import com.medassist.repository.PatientRepository;
import com.medassist.twilio.TwilioActionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/patients")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class PatientController {

    private final PatientRepository patientRepository;
    private final CheckupLogRepository checkupLogRepository;
    private final TwilioActionService twilioActionService;

    @GetMapping
    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    @PostMapping
    public Patient createPatient(@RequestBody Patient patient) {
        return patientRepository.save(patient);
    }

    @GetMapping("/{id}/logs")
    public List<CheckupLog> getPatientLogs(@PathVariable UUID id) {
        return checkupLogRepository.findByPatientIdOrderByLoggedAtDesc(id);
    }

    @PostMapping("/{id}/call")
    public ResponseEntity<Map<String, Object>> triggerOutboundCall(
            @PathVariable UUID id,
            @RequestParam String webhookBaseUrl) {

        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found: " + id));

        String callSid = twilioActionService.makeOutboundCheckupCall(
                patient.getPhoneNumber(),
                webhookBaseUrl
        );

        return ResponseEntity.ok(Map.of(
                "status", "INITIATED",
                "callSid", callSid,
                "patient", patient.getFullName()
        ));
    }
}
