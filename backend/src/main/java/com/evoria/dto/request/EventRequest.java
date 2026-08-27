package com.evoria.dto.request;

import java.time.LocalDate;
import java.time.LocalTime;

public class EventRequest {

    private String title;

    private String description;

    private LocalDate eventDate;

    private LocalTime eventTime;

    private Double ticketPrice;

    private Integer totalSeats;

    private String imageUrl;

    private Long categoryId;

    private Long venueId;

    private com.evoria.enums.EventStatus status;

    public com.evoria.enums.EventStatus getStatus() {
        return status;
    }

    public void setStatus(com.evoria.enums.EventStatus status) {
        this.status = status;
    }

	public String getTitle() {
		return title;
	}

	public void setTitle(String title) {
		this.title = title;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public LocalDate getEventDate() {
		return eventDate;
	}

	public void setEventDate(LocalDate eventDate) {
		this.eventDate = eventDate;
	}

	public LocalTime getEventTime() {
		return eventTime;
	}

	public void setEventTime(LocalTime eventTime) {
		this.eventTime = eventTime;
	}

	public Double getTicketPrice() {
		return ticketPrice;
	}

	public void setTicketPrice(Double ticketPrice) {
		this.ticketPrice = ticketPrice;
	}

	public Integer getTotalSeats() {
		return totalSeats;
	}

	public void setTotalSeats(Integer totalSeats) {
		this.totalSeats = totalSeats;
	}

	public String getImageUrl() {
		return imageUrl;
	}

	public void setImageUrl(String imageUrl) {
		this.imageUrl = imageUrl;
	}

	public Long getCategoryId() {
		return categoryId;
	}

	public void setCategoryId(Long categoryId) {
		this.categoryId = categoryId;
	}

	public Long getVenueId() {
		return venueId;
	}

	public void setVenueId(Long venueId) {
		this.venueId = venueId;
	}

	public EventRequest(String title, String description, LocalDate eventDate, LocalTime eventTime, Double ticketPrice,
			Integer totalSeats, String imageUrl, Long categoryId, Long venueId) {
		super();
		this.title = title;
		this.description = description;
		this.eventDate = eventDate;
		this.eventTime = eventTime;
		this.ticketPrice = ticketPrice;
		this.totalSeats = totalSeats;
		this.imageUrl = imageUrl;
		this.categoryId = categoryId;
		this.venueId = venueId;
	}

	public EventRequest() {
		super();
		// TODO Auto-generated constructor stub
	}

   
}