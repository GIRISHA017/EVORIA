package com.evoria.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.evoria.dto.request.WishlistRequest;
import com.evoria.dto.response.WishlistResponse;
import com.evoria.service.WishlistService;

@RestController
@RequestMapping("/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    // USER and ADMIN can add items to wishlist
    @PostMapping
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public WishlistResponse addToWishlist(@RequestBody WishlistRequest request) {
        return wishlistService.addToWishlist(request);
    }

    // USER and ADMIN can view wishlist
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public List<WishlistResponse> getUserWishlist(@PathVariable Long userId) {
        return wishlistService.getUserWishlist(userId);
    }

    // USER and ADMIN can remove wishlist items
    @DeleteMapping("/{wishlistId}")
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public String removeFromWishlist(@PathVariable Long wishlistId) {

        wishlistService.removeFromWishlist(wishlistId);

        return "Removed from wishlist successfully";
    }

    @DeleteMapping("/event/{eventId}")
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public String removeFromWishlistByEvent(@PathVariable Long eventId) {
        wishlistService.removeFromWishlistByEvent(eventId);
        return "Removed from wishlist successfully";
    }
}
