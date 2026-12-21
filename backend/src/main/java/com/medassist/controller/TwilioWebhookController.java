package com.medassist.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/twilio")
public class TwilioWebhookController {

    @Value("${app.public-wss-url}")
    private String publicWssUrl;

    @PostMapping(value = "/twiml", produces = MediaType.APPLICATION_XML_VALUE)
    public String generateConversationRelayTwiml() {
        return """
               <?xml version="1.0" encoding="UTF-8"?>
               <Response>
                   <Connect>
                       <ConversationRelay
                           url="%s/ws/voice"
                           ttsProvider="Google"
                           language="en-US"
                           welcomeGreeting="Hello, this is your post-operative care assistant. How are you feeling today?"
                           interruptible="true" />
                   </Connect>
               </Response>
               """.formatted(publicWssUrl);
    }
}