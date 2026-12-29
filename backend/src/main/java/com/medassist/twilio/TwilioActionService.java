package com.medassist.twilio;

import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Call;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;

@Slf4j
@Service
public class TwilioActionService {

    @Value("${twilio.account-sid}")
    private String accountSid;

    @Value("${twilio.auth-token}")
    private String authToken;

    @Value("${twilio.phone-number}")
    private String twilioPhoneNumber;

    @Value("${twilio.doctor-phone-number}")
    private String doctorPhoneNumber;

    @Value("${app.public-wss-url}")
    private String publicWssUrl;

    @PostConstruct
    public void init() {
        Twilio.init(accountSid, authToken);
        log.info("Twilio SDK initialized for number {}", twilioPhoneNumber);
    }

    /**
     * Initiates an outbound check-in call to a patient.
     * Twilio will hit the /api/twilio/twiml webhook when the patient answers.
     */
    public String makeOutboundCheckupCall(String patientPhoneNumber, String webhookBaseUrl) {
        String twimlUrl = webhookBaseUrl + "/api/twilio/twiml";
        log.info("Twilio Call -> TO='{}' FROM='{}' URL='{}'", patientPhoneNumber, twilioPhoneNumber, twimlUrl);
        Call call = Call.creator(
                new PhoneNumber(patientPhoneNumber),
                new PhoneNumber(twilioPhoneNumber),
                URI.create(twimlUrl)
        ).create();

        log.info("Outbound call initiated: sid={}, to={}", call.getSid(), patientPhoneNumber);
        
        return call.getSid();
    }

    /**
     * Sends an SMS reminder to the patient (e.g., medication instructions).
     */
    public void sendPatientSms(String patientPhoneNumber, String body) {
        Message message = Message.creator(
                new PhoneNumber(patientPhoneNumber),
                new PhoneNumber(twilioPhoneNumber),
                body
        ).create();
        log.info("Patient SMS sent: sid={}, to={}", message.getSid(), patientPhoneNumber);
    }

    /**
     * Sends an urgent RED triage alert SMS to the on-call physician.
     */
    public void sendDoctorRedAlert(String patientName, String summary) {
        String alertBody = "RED TRIAGE ALERT - Patient: " + patientName + ". Summary: " + summary;
        Message message = Message.creator(
                new PhoneNumber(doctorPhoneNumber),
                new PhoneNumber(twilioPhoneNumber),
                alertBody
        ).create();
        log.info("Doctor RED alert SMS sent: sid={}", message.getSid());
    }
}