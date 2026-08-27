package com.evoria.service;

import java.util.List;

import com.evoria.dto.request.NotificationRequest;
import com.evoria.dto.response.NotificationResponse;

public interface NotificationService {

    NotificationResponse createNotification(NotificationRequest request);

    List<NotificationResponse> getUserNotifications(Long userId);

    void deleteNotification(Long notificationId);

}