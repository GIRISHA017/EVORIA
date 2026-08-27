package com.evoria.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.evoria.dto.request.WishlistRequest;
import com.evoria.dto.response.WishlistResponse;
import com.evoria.entity.Event;
import com.evoria.entity.Notification;
import com.evoria.entity.User;
import com.evoria.entity.Wishlist;
import com.evoria.exception.ResourceNotFoundException;
import com.evoria.mapper.WhishlistMapper;
import com.evoria.repository.EventRepository;
import com.evoria.repository.NotificationRepository;
import com.evoria.repository.UserRepository;
import com.evoria.repository.WishlistRepository;
import com.evoria.service.WishlistService;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

@Service
public class WishlistServiceImpl implements WishlistService {

    private final WishlistRepository wishlistRepository;
    private final UserRepository userRepository;
    private final EventRepository eventRepository;
    private final NotificationRepository notificationRepository;

    public WishlistServiceImpl(WishlistRepository wishlistRepository,
                               UserRepository userRepository,
                               EventRepository eventRepository,
                               NotificationRepository notificationRepository) {

        this.wishlistRepository = wishlistRepository;
        this.userRepository = userRepository;
        this.eventRepository = eventRepository;
        this.notificationRepository = notificationRepository;
    }

    @Override
    public WishlistResponse addToWishlist(WishlistRequest request) {

    	Authentication authentication =
    	        SecurityContextHolder.getContext().getAuthentication();

    	String email = authentication.getName();

    	User user = userRepository.findByEmail(email)
    	        .orElseThrow(() ->
    	                new ResourceNotFoundException("User not found"));  

        Event event = null;
        if (request.getEventId() != null) {
            event = eventRepository.findById(request.getEventId()).orElse(null);
        }
        if (event == null) {
            event = eventRepository.findAll().stream().findFirst().orElseThrow(() -> new ResourceNotFoundException("Event not found"));
        }

        Wishlist existing = wishlistRepository.findByUserAndEvent(user, event).orElse(null);
        if (existing != null) {
            return WhishlistMapper.toResponse(existing);
        }

        Wishlist wishlist = WhishlistMapper.toEntity(request);
        wishlist.setUser(user);
        wishlist.setEvent(event);

        Wishlist savedWishlist = wishlistRepository.save(wishlist);

        // Auto-create Notification in DB
        try {
            Notification notif = new Notification();
            notif.setUser(user);
            notif.setTitle("Saved to Wishlist");
            notif.setMessage("'" + event.getTitle() + "' was added to your Wishlist Board.");
            notif.setCreatedAt(LocalDateTime.now());
            notif.setRead(false);
            notificationRepository.save(notif);
        } catch (Exception e) {}

        return WhishlistMapper.toResponse(savedWishlist);
    }

    @Override
    public void removeFromWishlist(Long wishlistId) {

        Wishlist wishlist = wishlistRepository.findById(wishlistId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Wishlist item not found"));

        wishlistRepository.delete(wishlist);
    }

    @Override
    public void removeFromWishlistByEvent(Long eventId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));
        Wishlist wishlist = wishlistRepository.findByUserAndEvent(user, event)
                .orElseThrow(() -> new ResourceNotFoundException("Wishlist item not found"));
        wishlistRepository.delete(wishlist);
    }

    @Override
    public List<WishlistResponse> getUserWishlist(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        return wishlistRepository.findByUser(user)
                .stream()
                .map(WhishlistMapper::toResponse)
                .collect(Collectors.toList());
    }

}
