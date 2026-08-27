package com.evoria.dto.response;

public class WishlistResponse {

    private Long wishlistId;
    private Long eventId;
    private String eventTitle;
    private String userName;
    private String venue;
    private String eventDate;
    private Double ticketPrice;
    private String imageUrl;

    public WishlistResponse() {
        super();
    }

    public WishlistResponse(Long wishlistId, Long eventId, String eventTitle, String userName, String venue, String eventDate, Double ticketPrice, String imageUrl) {
        super();
        this.wishlistId = wishlistId;
        this.eventId = eventId;
        this.eventTitle = eventTitle;
        this.userName = userName;
        this.venue = venue;
        this.eventDate = eventDate;
        this.ticketPrice = ticketPrice;
        this.imageUrl = imageUrl;
    }

    public Long getWishlistId() {
        return wishlistId;
    }

    public void setWishlistId(Long wishlistId) {
        this.wishlistId = wishlistId;
    }

    public Long getEventId() {
        return eventId;
    }

    public void setEventId(Long eventId) {
        this.eventId = eventId;
    }

    public String getEventTitle() {
        return eventTitle;
    }

    public void setEventTitle(String eventTitle) {
        this.eventTitle = eventTitle;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getVenue() {
        return venue;
    }

    public void setVenue(String venue) {
        this.venue = venue;
    }

    public String getEventDate() {
        return eventDate;
    }

    public void setEventDate(String eventDate) {
        this.eventDate = eventDate;
    }

    public Double getTicketPrice() {
        return ticketPrice;
    }

    public void setTicketPrice(Double ticketPrice) {
        this.ticketPrice = ticketPrice;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}