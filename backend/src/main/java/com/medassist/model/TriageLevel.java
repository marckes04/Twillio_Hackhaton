package com.medassist.model;

public enum TriageLevel {
    GREEN,   // Stable recovery, routine check-in
    YELLOW,  // Minor concern, send SMS reminder or schedule follow-up
    RED      // Critical flag (e.g., high fever, severe pain), alert doctor immediately
}