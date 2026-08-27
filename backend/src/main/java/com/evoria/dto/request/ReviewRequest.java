package com.evoria.dto.request;

public class ReviewRequest {

 
    private Long eventId;
    private Integer rating;
    private String comment;

    public ReviewRequest() {
    }

    public ReviewRequest( Long eventId,
                         Integer rating, String comment) {
      
        this.eventId = eventId;
        this.rating = rating;
        this.comment = comment;
    }

  

    public Long getEventId() {
        return eventId;
    }

    public void setEventId(Long eventId) {
        this.eventId = eventId;
    }

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }
}