package com.library.notificationservice.controller;

import com.library.notificationservice.dto.NotificationRequest;
import com.library.notificationservice.dto.NotificationResponse;
import com.library.notificationservice.service.NotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService service;

    @PostMapping("/internal/send")
    public NotificationResponse send(@Valid @RequestBody NotificationRequest request) {
        return service.createNotification(request);
    }

    @GetMapping("/me")
    public Page<NotificationResponse> getMyNotifications(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return service.getMyNotifications(userId, PageRequest.of(page, size));
    }

    @GetMapping("/me/unread")
    public Page<NotificationResponse> getUnread(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return service.getUnreadNotifications(userId, PageRequest.of(page, size));
    }

    @PatchMapping("/{id}/read")
    public NotificationResponse markAsRead(
            @PathVariable Long id,
            @RequestHeader("X-User-Id") Long userId
    ) {
        return service.markAsRead(id, userId);
    }

    @PatchMapping("/me/read-all")
    public String markAll(@RequestHeader("X-User-Id") Long userId) {
        service.markAllAsRead(userId);
        return "done";
    }

    @DeleteMapping("/{id}")
    public String delete(
            @PathVariable Long id,
            @RequestHeader("X-User-Id") Long userId
    ) {
        service.deleteNotification(id, userId);
        return "deleted";
    }
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/user/{userId}")
    public Page<NotificationResponse> getByUserId(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return service.getNotificationsByUserId(userId, PageRequest.of(page, size));
    }
    
}