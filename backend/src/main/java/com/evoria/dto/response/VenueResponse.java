package com.evoria.dto.response;

public class VenueResponse {

    private Long venueId;
    private String venueName;
    private String address;
    private String city;
    private String state;
    private Integer capacity;
    private String contactNumber;

    public VenueResponse() {
        super();
    }

    public VenueResponse(Long venueId, String venueName, String address,
                         String city, String state,
                         Integer capacity, String contactNumber) {
        super();
        this.venueId = venueId;
        this.venueName = venueName;
        this.address = address;
        this.city = city;
        this.state = state;
        this.capacity = capacity;
        this.contactNumber = contactNumber;
    }

    public Long getVenueId() {
        return venueId;
    }

    public void setVenueId(Long venueId) {
        this.venueId = venueId;
    }

    public String getVenueName() {
        return venueName;
    }

    public void setVenueName(String venueName) {
        this.venueName = venueName;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public String getContactNumber() {
        return contactNumber;
    }

    public void setContactNumber(String contactNumber) {
        this.contactNumber = contactNumber;
    }
}