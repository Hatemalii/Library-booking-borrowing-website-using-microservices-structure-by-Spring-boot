package com.library.notificationservice.service;

import com.library.notificationservice.dto.NotificationRequest;
import com.library.notificationservice.dto.NotificationResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface NotificationService {

    NotificationResponse createNotification(NotificationRequest request);

    Page<NotificationResponse> getMyNotifications(Long userId, Pageable pageable);

    Page<NotificationResponse> getUnreadNotifications(Long userId, Pageable pageable);

    Page<NotificationResponse> getNotificationsByUserId(Long userId, Pageable pageable);
    
    NotificationResponse markAsRead(Long notifId, Long userId);

    void markAllAsRead(Long userId);

    void deleteNotification(Long notifId, Long userId);

}
