package com.evoria.service;

import java.util.List;

import com.evoria.dto.request.ReviewRequest;
import com.evoria.dto.response.ReviewResponse;

public interface ReviewService {

    ReviewResponse addReview(ReviewRequest request);

    ReviewResponse updateReview(Long id, ReviewRequest request);

    void deleteReview(Long id);

    List<ReviewResponse> getEventReviews(Long eventId);

    List<ReviewResponse> getAllReviews();
}