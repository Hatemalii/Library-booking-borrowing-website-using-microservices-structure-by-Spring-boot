package com.library.notificationservice.service;

import com.library.notificationservice.dto.NotificationRequest;
import com.library.notificationservice.dto.NotificationResponse;
import com.library.notificationservice.entity.Notification;
import com.library.notificationservice.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import com.library.notificationservice.exception.ResourceNotFoundException;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository repository;

    @Override
    public NotificationResponse createNotification(NotificationRequest request) {
        Notification notification = Notification.builder()
                .userId(request.getUserId())
                .type(request.getType())
                .title(request.getTitle())
                .message(request.getMessage())
                .read(false)
                .createdAt(LocalDateTime.now())
                .build();

        return map(repository.save(notification));
    }

    @Override
    public Page<NotificationResponse> getMyNotifications(Long userId, Pageable pageable) {
        return repository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(this::map);
    }

    @Override
    public Page<NotificationResponse> getUnreadNotifications(Long userId, Pageable pageable) {
        return repository.findByUserIdAndReadFalseOrderByCreatedAtDesc(userId, pageable)
                .map(this::map);
    }

    @Override
    public NotificationResponse markAsRead(Long notifId, Long userId) {
        Notification n = repository.findById(notifId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));

        if (!n.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        n.setRead(true);
        return map(repository.save(n));
    }

    @Override
    public void markAllAsRead(Long userId) {
        Page<Notification> page = repository
                .findByUserIdAndReadFalseOrderByCreatedAtDesc(userId, Pageable.unpaged());

        page.getContent().forEach(n -> n.setRead(true));
        repository.saveAll(page.getContent());
    }

    @Override
    public void deleteNotification(Long notifId, Long userId) {
        Notification n = repository.findById(notifId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));

        if (!n.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        repository.delete(n);
    }
    @Override
    public Page<NotificationResponse> getNotificationsByUserId(Long userId, Pageable pageable) {
        return repository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(this::map);
    }
    

    private NotificationResponse map(Notification n) {
        return NotificationResponse.builder()
                .id(n.getId())
                .userId(n.getUserId())
                .type(n.getType())
                .title(n.getTitle())
                .message(n.getMessage())
                .read(n.isRead())
                .createdAt(n.getCreatedAt())
                .build();
    }
}