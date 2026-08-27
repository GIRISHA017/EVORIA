package com.evoria.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.evoria.dto.request.ReviewRequest;
import com.evoria.dto.response.ReviewResponse;
import com.evoria.entity.Event;
import com.evoria.entity.Review;
import com.evoria.entity.User;
import com.evoria.exception.ResourceNotFoundException;
import com.evoria.mapper.ReviewMapper;
import com.evoria.repository.EventRepository;
import com.evoria.repository.ReviewRepository;
import com.evoria.repository.UserRepository;
import com.evoria.service.ReviewService;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

@Service
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final EventRepository eventRepository;

    public ReviewServiceImpl(ReviewRepository reviewRepository,
                             UserRepository userRepository,
                             EventRepository eventRepository) {

        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
        this.eventRepository = eventRepository;
    }

    @Override
    public ReviewResponse addReview(ReviewRequest request) {

    	Authentication authentication =
    	        SecurityContextHolder.getContext().getAuthentication();

    	String email = authentication.getName();

    	User user = userRepository.findByEmail(email)
    	        .orElseThrow(() ->
    	                new ResourceNotFoundException("User not found")); 

        Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Event not found"));

        Review review = ReviewMapper.toEntity(request);

        review.setUser(user);
        review.setEvent(event);
        review.setReviewDate(LocalDateTime.now());

        Review savedReview = reviewRepository.save(review);

        return ReviewMapper.toResponse(savedReview);
    }

    @Override
    public ReviewResponse updateReview(Long id, ReviewRequest request) {

        Review review = reviewRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Review not found"));

        review.setRating(request.getRating());
        review.setComment(request.getComment());

        Review updatedReview = reviewRepository.save(review);

        return ReviewMapper.toResponse(updatedReview);
    }
    @Override
    public void deleteReview(Long id) {

        Review review = reviewRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Review not found"));

        reviewRepository.delete(review);
    }

    @Override
    public List<ReviewResponse> getEventReviews(Long eventId) {

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Event not found"));

        return reviewRepository.findByEvent(event)
                .stream()
                .map(ReviewMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ReviewResponse> getAllReviews() {
        return reviewRepository.findAll()
                .stream()
                .map(ReviewMapper::toResponse)
                .collect(Collectors.toList());
    }

}