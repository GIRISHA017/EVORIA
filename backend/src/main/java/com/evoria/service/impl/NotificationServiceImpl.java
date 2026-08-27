package com.evoria.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.evoria.dto.request.NotificationRequest;
import com.evoria.dto.response.NotificationResponse;
import com.evoria.entity.Notification;
import com.evoria.entity.User;
import com.evoria.exception.ResourceNotFoundException;
import com.evoria.mapper.NotificationMapper;
import com.evoria.repository.NotificationRepository;
import com.evoria.repository.UserRepository;
import com.evoria.service.NotificationService;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

@Service
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationServiceImpl(NotificationRepository notificationRepository,
                                   UserRepository userRepository) {

        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Override
    public NotificationResponse createNotification(NotificationRequest request) {

    	Authentication authentication =
    	        SecurityContextHolder.getContext().getAuthentication();

    	String email = authentication.getName();

    	User user = userRepository.findByEmail(email)
    	        .orElseThrow(() ->
    	                new ResourceNotFoundException("User not found"));
        Notification notification = NotificationMapper.toEntity(request);

        notification.setUser(user);
        notification.setCreatedAt(LocalDateTime.now());
        notification.setRead(false);

        Notification savedNotification =
                notificationRepository.save(notification);

        return NotificationMapper.toResponse(savedNotification);
    }
    @Override
    public List<NotificationResponse> getUserNotifications(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        return notificationRepository.findByUser(user)
                .stream()
                .map(NotificationMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public void deleteNotification(Long notificationId) {

        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Notification not found"));

        notificationRepository.delete(notification);
    }

}