package com.medassist.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "checkup_logs")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class CheckupLog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    @JsonIgnore
    private Patient patient;

    private String twilioCallSid;

    @Column(nullable = false)
    private String direction; // "INBOUND" or "OUTBOUND"

    private Integer painLevel; // 1-10 scale
    private Boolean hasFever;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TriageLevel triageLevel;

    @Column(columnDefinition = "TEXT")
    private String aiSummary;

    @Builder.Default
    private LocalDateTime loggedAt = LocalDateTime.now();
}