package com.evoria.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.evoria.dto.request.NotificationRequest;
import com.evoria.dto.response.NotificationResponse;
import com.evoria.service.NotificationService;

@RestController
@RequestMapping("/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    // USER and ADMIN can create notifications
    @PostMapping
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public NotificationResponse createNotification(
            @RequestBody NotificationRequest request) {

        return notificationService.createNotification(request);
    }

    // USER and ADMIN can view notifications
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public List<NotificationResponse> getUserNotifications(
            @PathVariable Long userId) {

        return notificationService.getUserNotifications(userId);
    }

    // USER and ADMIN can delete notifications
    @DeleteMapping("/{notificationId}")
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public String deleteNotification(
            @PathVariable Long notificationId) {

        notificationService.deleteNotification(notificationId);

        return "Notification deleted successfully";
    }
}