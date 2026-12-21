package com.medassist.websocket;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.medassist.service.TriageOrchestratorService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
@RequiredArgsConstructor
public class VoiceWebSocketHandler extends TextWebSocketHandler {

    private final ObjectMapper objectMapper;
    private final TriageOrchestratorService triageOrchestratorService;

    // Tracks active Twilio callSid per WebSocket session
    private final Map<String, String> sessionCallSidMap = new ConcurrentHashMap<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        log.info("Twilio Conversation Relay WebSocket connected: sessionId={}", session.getId());
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        JsonNode payload = objectMapper.readTree(message.getPayload());
        String type = payload.path("type").asText();

        switch (type) {
            case "setup" -> handleSetup(session, payload);
            case "prompt" -> handlePrompt(session, payload);
            case "interrupt" -> handleInterrupt(session, payload);
            default -> log.debug("Unhandled Conversation Relay event type='{}': {}", type, payload);
        }
    }

    private void handleSetup(WebSocketSession session, JsonNode payload) {
        String callSid = payload.path("callSid").asText();
        String from = payload.path("from").asText();
        String to = payload.path("to").asText();

        sessionCallSidMap.put(session.getId(), callSid);
        log.info("Call setup received: callSid={}, from={}, to={}", callSid, from, to);

        triageOrchestratorService.initializeSession(callSid, from);
    }

    private void handlePrompt(WebSocketSession session, JsonNode payload) throws IOException {
        String callSid = sessionCallSidMap.getOrDefault(session.getId(), "unknown");
        String voicePrompt = payload.path("voicePrompt").asText();
        log.info("Patient said [callSid={}]: {}", callSid, voicePrompt);

        String reply = triageOrchestratorService.handlePatientPrompt(callSid, voicePrompt);
        sendTextResponse(session, reply);
    }

    private void handleInterrupt(WebSocketSession session, JsonNode payload) {
        String callSid = sessionCallSidMap.getOrDefault(session.getId(), "unknown");
        String utteranceUntilInterrupt = payload.path("utteranceUntilInterrupt").asText();
        log.info("Patient interrupted AI [callSid={}]: spoken so far='{}'", callSid, utteranceUntilInterrupt);
    }

    public void sendTextResponse(WebSocketSession session, String text) throws IOException {
        if (!session.isOpen()) {
            return;
        }
        Map<String, Object> response = Map.of(
                "type", "text",
                "token", text,
                "last", true
        );
        String json = objectMapper.writeValueAsString(response);
        session.sendMessage(new TextMessage(json));
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        String callSid = sessionCallSidMap.remove(session.getId());
        if (callSid != null) {
            triageOrchestratorService.cleanupSession(callSid);
        }
        log.info("WebSocket closed: sessionId={}, callSid={}, status={}", session.getId(), callSid, status);
    }
}