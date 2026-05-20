package com.library.notificationservice.event;

import com.library.common.event.NotificationEvent;
import com.library.notificationservice.dto.NotificationRequest;
import com.library.notificationservice.entity.NotificationType;
import com.library.notificationservice.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class NotificationEventConsumer {

    private final NotificationService notificationService;

    @KafkaListener(topics = "${library.kafka.notification-topic:library.notifications}")
    public void consume(NotificationEvent event) {
        NotificationRequest request = new NotificationRequest();
        request.setUserId(event.getUserId());
        request.setType(resolveType(event.getType()));
        request.setTitle(event.getTitle());
        request.setMessage(event.getMessage());

        notificationService.createNotification(request);
    }

    private NotificationType resolveType(String type) {
        if ("PURCHASE_CREATED".equals(type)) {
            return NotificationType.PURCHASE_CONFIRMED;
        }
        return NotificationType.valueOf(type);
    }
}
