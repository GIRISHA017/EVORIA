package com.evoria.dto.request;

public class BookingRequest {

    private Long eventId;
    private Integer ticketCount;
    private String couponCode;

    public BookingRequest() {
        super();
    }

    public BookingRequest(Long eventId, Integer ticketCount, String couponCode) {
        super();
        this.eventId = eventId;
        this.ticketCount = ticketCount;
        this.couponCode = couponCode;
    }

    public Long getEventId() {
        return eventId;
    }

    public void setEventId(Long eventId) {
        this.eventId = eventId;
    }

    public Integer getTicketCount() {
        return ticketCount;
    }

    public void setTicketCount(Integer ticketCount) {
        this.ticketCount = ticketCount;
    }

    public String getCouponCode() {
        return couponCode;
    }

    public void setCouponCode(String couponCode) {
        this.couponCode = couponCode;
    }
}