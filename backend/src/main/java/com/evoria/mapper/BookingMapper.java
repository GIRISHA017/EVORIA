package com.evoria.mapper;

import com.evoria.dto.request.BookingRequest;
import com.evoria.dto.response.BookingResponse;
import com.evoria.entity.Booking;

public class BookingMapper {

    private BookingMapper() {
    }

    public static Booking toEntity(BookingRequest request) {

        Booking booking = new Booking();

        booking.setTicketCount(request.getTicketCount());

        return booking;
    }

    public static BookingResponse toResponse(Booking booking) {

        BookingResponse response = new BookingResponse();

        response.setBookingId(booking.getId());

        if (booking.getEvent() != null) {
            response.setEventId(booking.getEvent().getId());
            response.setEventName(booking.getEvent().getTitle());
            if (booking.getEvent().getEventDate() != null) {
                response.setEventDate(booking.getEvent().getEventDate().toString());
            }
            if (booking.getEvent().getVenue() != null) {
                response.setVenueName(booking.getEvent().getVenue().getVenueName());
            }
            response.setImageUrl(booking.getEvent().getImageUrl());
        }

        if (booking.getUser() != null) {
            response.setUserId(booking.getUser().getId());
        }

        response.setTicketCount(booking.getTicketCount());
        response.setTotalAmount(booking.getTotalAmount());

        if (booking.getStatus() != null) {
            response.setBookingStatus(booking.getStatus().name());
        }

        return response;
    }
}