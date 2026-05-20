package com.lms.borrowing.event;

import com.library.common.event.NotificationEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class BorrowEventPublisher {

    private final KafkaTemplate<String, NotificationEvent> kafkaTemplate;

    @Value("${library.kafka.notification-topic:library.notifications}")
    private String notificationTopic;

    public void publishBookBorrowed(Long userId, Long bookId, LocalDate dueDate) {
        publish(userId, "BORROW_CONFIRMED", "Book Borrowed",
                "You have successfully borrowed book ID " + bookId + ". Due date: " + dueDate);
    }

    public void publishBookReturned(Long userId, Long bookId) {
        publish(userId, "RETURN_CONFIRMED", "Book Returned",
                "You have successfully returned book ID " + bookId);
    }

    private void publish(Long userId, String type, String title, String message) {
        NotificationEvent event = NotificationEvent.builder()
                .userId(userId)
                .type(type)
                .title(title)
                .message(message)
                .source("borrow-service")
                .createdAt(LocalDateTime.now())
                .build();

        try {
            kafkaTemplate.send(notificationTopic, userId.toString(), event);
        } catch (Exception ex) {
            System.err.println("Failed to publish borrow notification event: " + ex.getMessage());
        }
    }
}
