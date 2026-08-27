package com.evoria.service;

import java.util.List;

import com.evoria.dto.request.WishlistRequest;
import com.evoria.dto.response.WishlistResponse;

public interface WishlistService {

    WishlistResponse addToWishlist(WishlistRequest request);

    void removeFromWishlist(Long wishlistId);

    void removeFromWishlistByEvent(Long eventId);

    List<WishlistResponse> getUserWishlist(Long userId);
}
