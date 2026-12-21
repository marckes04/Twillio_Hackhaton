package com.medassist.repository;

import com.medassist.model.MedicationPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface MedicationPlanRepository extends JpaRepository<MedicationPlan, UUID> {
    List<MedicationPlan> findByPatientId(UUID patientId);
}
