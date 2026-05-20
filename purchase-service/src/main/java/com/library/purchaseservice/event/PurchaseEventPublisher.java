package com.library.purchaseservice.event;

import com.library.common.event.NotificationEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class PurchaseEventPublisher {

    private final KafkaTemplate<String, NotificationEvent> kafkaTemplate;

    @Value("${library.kafka.notification-topic:library.notifications}")
    private String notificationTopic;

    public void publishPurchaseCreated(Long userId, Long bookId) {
        NotificationEvent event = NotificationEvent.builder()
                .userId(userId)
                .type("PURCHASE_CONFIRMED")
                .title("Purchase Created")
                .message("Your purchase order for book ID " + bookId + " was created.")
                .source("purchase-service")
                .createdAt(LocalDateTime.now())
                .build();

        try {
            kafkaTemplate.send(notificationTopic, userId.toString(), event);
        } catch (Exception ex) {
            System.err.println("Failed to publish purchase notification event: " + ex.getMessage());
        }
    }
}
