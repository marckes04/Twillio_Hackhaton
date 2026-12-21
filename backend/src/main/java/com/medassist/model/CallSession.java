package com.medassist.model;

import lombok.*;
import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Data
@NoArgsConstructor @AllArgsConstructor
@Builder
public class CallSession implements Serializable {

    private String callSid;
    private UUID patientId;
    private String patientName;
    private String phoneNumber;
    private String procedureType;

    @Builder.Default
    private TriageLevel currentTriage = TriageLevel.GREEN;

    @Builder.Default
    private List<String> conversationHistory = new ArrayList<>();
}