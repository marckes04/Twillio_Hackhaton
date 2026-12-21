package com.medassist.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.medassist.model.TriageLevel;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class GeminiService {

    private final ObjectMapper objectMapper;
    private final RestClient restClient = RestClient.create();

    @Value("${gemini.api-key}")
    private String apiKey;

    @Value("${gemini.model:gemini-2.5-flash}")
    private String model;

    public record TriageDecision(
            String reply,
            TriageLevel triageLevel,
            Integer painLevel,
            Boolean hasFever,
            String summary,
            String patientSmsText
    ) {}

    public TriageDecision analyzeUtterance(String systemPrompt, List<String> conversationHistory, String userUtterance) {
        String url = String.format(
                "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s",
                model, apiKey
        );

        String fullPrompt = systemPrompt
                + "\n\nConversation so far:\n" + String.join("\n", conversationHistory)
                + "\nPatient: " + userUtterance;

        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of(
                        "parts", List.of(Map.of("text", fullPrompt))
                )),
                "generationConfig", Map.of(
                        "responseMimeType", "application/json",
                        "temperature", 0.2
                )
        );

        try {
            String rawResponse = restClient.post()
                    .uri(url)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(rawResponse);
            String jsonText = root.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText();

            JsonNode decision = objectMapper.readTree(jsonText);

            return new TriageDecision(
                    decision.path("reply").asText("Thank you, I have noted that for your care team."),
                    TriageLevel.valueOf(decision.path("triageLevel").asText("GREEN").toUpperCase()),
                    decision.has("painLevel") && !decision.get("painLevel").isNull()
                            ? decision.get("painLevel").asInt() : null,
                    decision.has("hasFever") && !decision.get("hasFever").isNull()
                            ? decision.get("hasFever").asBoolean() : false,
                    decision.path("summary").asText(userUtterance),
                    decision.has("patientSmsText") && !decision.get("patientSmsText").isNull()
                            ? decision.get("patientSmsText").asText() : null
            );
        } catch (Exception e) {
            log.error("Gemini API error: {}", e.getMessage(), e);
            return new TriageDecision(
                    "I am having a brief technical issue, so I have logged your message for your care team. If this is an emergency, please call emergency services right away.",
                    TriageLevel.YELLOW,
                    null,
                    false,
                    "Fallback triggered due to LLM error: " + userUtterance,
                    null
            );
        }
    }
}