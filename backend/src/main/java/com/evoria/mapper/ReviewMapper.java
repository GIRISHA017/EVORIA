package com.evoria.mapper;

import com.evoria.dto.request.ReviewRequest;
import com.evoria.dto.response.ReviewResponse;
import com.evoria.entity.Review;

public class ReviewMapper {

    private ReviewMapper() {
    }

    public static Review toEntity(ReviewRequest request) {

        Review review = new Review();

        review.setRating(request.getRating());
        review.setComment(request.getComment());

        return review;
    }

    public static ReviewResponse toResponse(Review review) {

        ReviewResponse response = new ReviewResponse();

        response.setReviewId(review.getId());

        if (review.getEvent() != null) {
            response.setEventTitle(review.getEvent().getTitle());
        }

        if (review.getUser() != null) {
            response.setUserName(review.getUser().getFullName());
        }

        response.setRating(review.getRating());
        response.setComment(review.getComment());

        return response;
    }
}