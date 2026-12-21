package com.medassist.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.util.UUID;

@Entity
@Table(name = "medication_plans")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class MedicationPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    @JsonIgnore
    private Patient patient;

    @Column(nullable = false)
    private String medicationName; // e.g., "Ibuprofen"

    @Column(nullable = false)
    private String dosage; // e.g., "400 mg"

    @Column(nullable = false)
    private String frequency; // e.g., "Every 8 hours with food"

    @Column(columnDefinition = "TEXT")
    private String specialInstructions; // e.g., "Do not exceed 3 tablets in 24h"
}