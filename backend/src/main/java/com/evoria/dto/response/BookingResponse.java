package com.evoria.dto.response;

public class BookingResponse {

    private Long bookingId;
    private Long eventId;
    private String eventName;
    private String eventDate;
    private String venueName;
    private String imageUrl;
    private Integer ticketCount;
    private Double totalAmount;
    private Long UserId;
    private String bookingStatus;

    public BookingResponse() {
        super();
    }

    public BookingResponse(Long bookingId, Long eventId, String eventName, String eventDate, String venueName, String imageUrl, Integer ticketCount, Double totalAmount, String bookingStatus, Long userId) {
        super();
        this.bookingId = bookingId;
        this.eventId = eventId;
        this.eventName = eventName;
        this.eventDate = eventDate;
        this.venueName = venueName;
        this.imageUrl = imageUrl;
        this.ticketCount = ticketCount;
        this.totalAmount = totalAmount;
        this.bookingStatus = bookingStatus;
        this.UserId = userId;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public Long getEventId() {
        return eventId;
    }

    public void setEventId(Long eventId) {
        this.eventId = eventId;
    }

    public String getEventName() {
        return eventName;
    }

    public void setEventName(String eventName) {
        this.eventName = eventName;
    }

    public String getEventDate() {
        return eventDate;
    }

    public void setEventDate(String eventDate) {
        this.eventDate = eventDate;
    }

    public String getVenueName() {
        return venueName;
    }

    public void setVenueName(String venueName) {
        this.venueName = venueName;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Integer getTicketCount() {
        return ticketCount;
    }

    public void setTicketCount(Integer ticketCount) {
        this.ticketCount = ticketCount;
    }

    public Double getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(Double totalAmount) {
        this.totalAmount = totalAmount;
    }

    public String getBookingStatus() {
        return bookingStatus;
    }

    public void setBookingStatus(String bookingStatus) {
        this.bookingStatus = bookingStatus;
    }

    public Long getUserId() {
        return UserId;
    }

    public void setUserId(Long userId) {
        this.UserId = userId;
    }
}