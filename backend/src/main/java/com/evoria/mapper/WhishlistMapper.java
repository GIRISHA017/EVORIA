package com.evoria.mapper;

import com.evoria.dto.request.WishlistRequest;
import com.evoria.dto.response.WishlistResponse;
import com.evoria.entity.Wishlist;

public class WhishlistMapper {

    private WhishlistMapper() {
    }

    public static Wishlist toEntity(WishlistRequest request) {

        Wishlist wishlist = new Wishlist();

        return wishlist;
    }

    public static WishlistResponse toResponse(Wishlist wishlist) {

        WishlistResponse response = new WishlistResponse();

        response.setWishlistId(wishlist.getId());

        if (wishlist.getEvent() != null) {
            response.setEventId(wishlist.getEvent().getId());
            response.setEventTitle(wishlist.getEvent().getTitle());
            response.setTicketPrice(wishlist.getEvent().getTicketPrice());
            response.setImageUrl(wishlist.getEvent().getImageUrl());
            if (wishlist.getEvent().getEventDate() != null) {
                response.setEventDate(wishlist.getEvent().getEventDate().toString());
            }
            if (wishlist.getEvent().getVenue() != null) {
                response.setVenue(wishlist.getEvent().getVenue().getVenueName());
            }
        }

        if (wishlist.getUser() != null) {
            response.setUserName(wishlist.getUser().getFullName());
        }

        return response;
    }
}