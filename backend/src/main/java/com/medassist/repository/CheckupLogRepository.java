package com.medassist.repository;

import com.medassist.model.CheckupLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface CheckupLogRepository extends JpaRepository<CheckupLog, UUID> {
    List<CheckupLog> findByPatientIdOrderByLoggedAtDesc(UUID patientId);
}
