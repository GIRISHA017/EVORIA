package com.evoria.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

import com.evoria.enums.NotificationType;

@Entity
@Table(name = "notifications")
public class Notification {
	@ManyToOne
	@JoinColumn(name = "user_id")
	private User user;
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @Column(length = 1000)
    private String message;
    

    public User getUser() {
		return user;
	}

	public void setUser(User user) {
		this.user = user;
	}

	@Enumerated(EnumType.STRING)
    private NotificationType notificationType;

    private LocalDateTime createdAt;

    private boolean isRead;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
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

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	public boolean isRead() {
		return isRead;
	}

	public void setRead(boolean isRead) {
		this.isRead = isRead;
	}

	public Notification() {
		super();
		// TODO Auto-generated constructor stub
	}

	public Notification(Long id, String title, String message, NotificationType notificationType,
			LocalDateTime createdAt, boolean isRead) {
		super();
		this.id = id;
		this.title = title;
		this.message = message;
		this.notificationType = notificationType;
		this.createdAt = createdAt;
		this.isRead = isRead;
	}

}