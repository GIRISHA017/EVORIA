package com.evoria.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.evoria.dto.request.ReviewRequest;
import com.evoria.dto.response.ReviewResponse;
import com.evoria.service.ReviewService;

@RestController
@RequestMapping("/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    // USER and ADMIN can add reviews
    @PostMapping
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public ReviewResponse addReview(@RequestBody ReviewRequest request) {
        return reviewService.addReview(request);
    }

    // USER and ADMIN can update reviews
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public ReviewResponse updateReview(@PathVariable Long id,
                                       @RequestBody ReviewRequest request) {
        return reviewService.updateReview(id, request);
    }

    // ADMIN can delete reviews
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public String deleteReview(@PathVariable Long id) {
        reviewService.deleteReview(id);
        return "Review deleted successfully";
    }

    // Everyone can view all reviews
    @GetMapping
    public List<ReviewResponse> getAllReviews() {
        return reviewService.getAllReviews();
    }

    // Everyone can view reviews of an event
    @GetMapping("/event/{eventId}")
    public List<ReviewResponse> getEventReviews(@PathVariable Long eventId) {
        return reviewService.getEventReviews(eventId);
    }
}