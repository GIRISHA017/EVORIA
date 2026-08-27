
package com.evoria.dto.request;

public class WishlistRequest {

 
    private Long eventId;

    public WishlistRequest() {
    }

    public WishlistRequest( Long eventId) {
       
        this.eventId = eventId;
    }
    public Long getEventId() {
        return eventId;
    }

    public void setEventId(Long eventId) {
        this.eventId = eventId;
    }
}