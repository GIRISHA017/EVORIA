package com.evoria.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "wishlist")
public class Wishlist {

	@ManyToOne
	@JoinColumn(name = "user_id")
	private User user;
	@ManyToOne
	@JoinColumn(name = "event_id")
	private Event event;
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

	public Long getId() {
		return id;
	}

	public User getUser() {
		return user;
	}

	public void setUser(User user) {
		this.user = user;
	}

	public Event getEvent() {
		return event;
	}

	public void setEvent(Event event) {
		this.event = event;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Wishlist(Long id) {
		super();
		this.id = id;
	}

	public Wishlist() {
		super();
		// TODO Auto-generated constructor stub
	}

	public Wishlist(User user, Event event, Long id) {
		super();
		this.user = user;
		this.event = event;
		this.id = id;
	}

    
}