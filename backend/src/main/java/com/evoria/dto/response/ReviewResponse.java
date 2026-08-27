package com.evoria.dto.response;

public class ReviewResponse {

    private Long reviewId;
    private String eventTitle;
    private String userName;
    private Integer rating;
    private String comment;

    public ReviewResponse() {
        super();
    }

    public ReviewResponse(Long reviewId, String eventTitle, String userName, Integer rating, String comment) {
        super();
        this.reviewId = reviewId;
        this.eventTitle = eventTitle;
        this.userName = userName;
        this.rating = rating;
        this.comment = comment;
    }

    public Long getReviewId() {
        return reviewId;
    }

    public void setReviewId(Long reviewId) {
        this.reviewId = reviewId;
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