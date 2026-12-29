package com.medassist.config;

import com.medassist.model.CheckupLog;
import com.medassist.model.MedicationPlan;
import com.medassist.model.Patient;
import com.medassist.model.TriageLevel;
import com.medassist.repository.CheckupLogRepository;
import com.medassist.repository.MedicationPlanRepository;
import com.medassist.repository.PatientRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedDatabase(
            PatientRepository patientRepository,
            MedicationPlanRepository medicationPlanRepository,
            CheckupLogRepository checkupLogRepository
    ) {
        return args -> {
            // Only seed if the database is empty
            if (patientRepository.count() > 0) {
                return;
            }

            // 1. Patient - GREEN (Stable)
            Patient jane = new Patient();
            jane.setFullName("Jane Doe");
            jane.setPhoneNumber("+4915112345678");
            jane.setProcedureType("Knee Replacement");
            jane.setSurgeryDate(LocalDate.now().minusDays(4));
            jane.setCurrentStatus(TriageLevel.GREEN);
            jane = patientRepository.save(jane);

            MedicationPlan janeMed = new MedicationPlan();
            janeMed.setPatient(jane);
            janeMed.setMedicationName("Ibuprofen");
            janeMed.setDosage("400mg");
            janeMed.setFrequency("Every 8 hours with food");
            janeMed.setSpecialInstructions("Avoid taking on an empty stomach.");
            medicationPlanRepository.save(janeMed);

            CheckupLog janeLog = new CheckupLog();
            janeLog.setPatient(jane);
            janeLog.setDirection("OUTBOUND");
            janeLog.setPainLevel(2);
            janeLog.setHasFever(false);
            janeLog.setTriageLevel(TriageLevel.GREEN);
            janeLog.setAiSummary("Patient reports mild soreness (2/10), no fever, and steady mobility improvement.");
            janeLog.setTwilioCallSid("SM_SEED_001");
            janeLog.setLoggedAt(LocalDateTime.now().minusHours(5));
            checkupLogRepository.save(janeLog);

            // 2. Patient - YELLOW (Monitor)
            Patient marcos = new Patient();
            marcos.setFullName("Marcos Julio Alvarez");
            marcos.setPhoneNumber("+45123455858");
            marcos.setProcedureType("Appendectomy");
            marcos.setSurgeryDate(LocalDate.now().minusDays(2));
            marcos.setCurrentStatus(TriageLevel.YELLOW);
            marcos = patientRepository.save(marcos);

            MedicationPlan marcosMed = new MedicationPlan();
            marcosMed.setPatient(marcos);
            marcosMed.setMedicationName("Paracetamol");
            marcosMed.setDosage("500mg");
            marcosMed.setFrequency("Every 6 hours as needed");
            marcosMed.setSpecialInstructions("Do not exceed 4g in 24 hours.");
            medicationPlanRepository.save(marcosMed);

            CheckupLog marcosLog = new CheckupLog();
            marcosLog.setPatient(marcos);
            marcosLog.setDirection("OUTBOUND");
            marcosLog.setPainLevel(5);
            marcosLog.setHasFever(false);
            marcosLog.setTriageLevel(TriageLevel.YELLOW);
            marcosLog.setAiSummary("Moderate abdominal discomfort (5/10). No fever. Scheduled follow-up checkup in 12 hours.");
            marcosLog.setTwilioCallSid("SM_SEED_002");
            marcosLog.setLoggedAt(LocalDateTime.now().minusHours(3));
            checkupLogRepository.save(marcosLog);

            // 3. Patient - RED (Urgent)
            Patient elena = new Patient();
            elena.setFullName("Elena Rostova");
            elena.setPhoneNumber("+4917698765432");
            elena.setProcedureType("Hip Arthroplasty");
            elena.setSurgeryDate(LocalDate.now().minusDays(1));
            elena.setCurrentStatus(TriageLevel.RED);
            elena = patientRepository.save(elena);

            MedicationPlan elenaMed = new MedicationPlan();
            elenaMed.setPatient(elena);
            elenaMed.setMedicationName("Enoxaparin");
            elenaMed.setDosage("40mg");
            elenaMed.setFrequency("Once daily");
            elenaMed.setSpecialInstructions("Subcutaneous injection to prevent blood clots.");
            medicationPlanRepository.save(elenaMed);

            CheckupLog elenaLog = new CheckupLog();
            elenaLog.setPatient(elena);
            elenaLog.setDirection("INBOUND");
            elenaLog.setPainLevel(8);
            elenaLog.setHasFever(true);
            elenaLog.setTriageLevel(TriageLevel.RED);
            elenaLog.setAiSummary("Patient called reporting severe pain (8/10) and fever (38.7°C). Escalated for immediate physician review.");
            elenaLog.setTwilioCallSid("SM_SEED_003");
            elenaLog.setLoggedAt(LocalDateTime.now().minusMinutes(45));
            checkupLogRepository.save(elenaLog);
        };
    }
}