package com.evoria.dto.request;

import com.evoria.enums.NotificationType;

public class NotificationRequest {

   
    private String title;
    private String message;
    private NotificationType notificationType;

    public NotificationRequest() {
        super();
    }

    public NotificationRequest( String title, String message,
                               NotificationType notificationType) {
        super();
        this.title = title;
        this.message = message;
        this.notificationType = notificationType;
    }

   

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public NotificationType getNotificationType() {
        return notificationType;
    }

    public void setNotificationType(NotificationType notificationType) {
        this.notificationType = notificationType;
    }
}