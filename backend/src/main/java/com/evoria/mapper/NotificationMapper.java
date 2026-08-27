package com.evoria.mapper;

import com.evoria.dto.request.NotificationRequest;
import com.evoria.dto.response.NotificationResponse;
import com.evoria.entity.Notification;

public class NotificationMapper {

    private NotificationMapper() {
    }

    public static Notification toEntity(NotificationRequest request) {

        Notification notification = new Notification();

        notification.setTitle(request.getTitle());
        notification.setMessage(request.getMessage());
        notification.setNotificationType(request.getNotificationType());

        return notification;
    }

    public static NotificationResponse toResponse(Notification notification) {

        NotificationResponse response = new NotificationResponse();

        response.setNotificationId(notification.getId());
        response.setTitle(notification.getTitle());
        response.setMessage(notification.getMessage());

        if (notification.getNotificationType() != null) {
            response.setNotificationType(notification.getNotificationType().name());
        }

        response.setRead(notification.isRead());

        return response;
    }
}