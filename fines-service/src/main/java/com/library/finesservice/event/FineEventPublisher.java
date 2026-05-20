package com.library.finesservice.event;

import com.library.common.event.NotificationEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class FineEventPublisher {

    private final KafkaTemplate<String, NotificationEvent> kafkaTemplate;

    @Value("${library.kafka.notification-topic:library.notifications}")
    private String notificationTopic;

    public void publishFineIssued(Long userId, double amount, String reason) {
        publish(userId, "FINE_ISSUED", "New Fine Issued",
                "You have been issued a fine of $" + amount + " for: " + reason);
    }

    public void publishFinePaid(Long userId, double amount) {
        publish(userId, "FINE_PAID", "Fine Paid",
                "Your fine of $" + amount + " has been successfully paid.");
    }

    private void publish(Long userId, String type, String title, String message) {
        NotificationEvent event = NotificationEvent.builder()
                .userId(userId)
                .type(type)
                .title(title)
                .message(message)
                .source("fines-service")
                .createdAt(LocalDateTime.now())
                .build();

        try {
            kafkaTemplate.send(notificationTopic, userId.toString(), event);
        } catch (Exception ex) {
            System.err.println("Failed to publish fine notification event: " + ex.getMessage());
        }
    }
}
