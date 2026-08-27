package com.evoria.service;

import java.util.List;

import com.evoria.dto.request.BookingRequest;
import com.evoria.dto.response.BookingResponse;

public interface BookingService {

    BookingResponse createBooking(BookingRequest request);

    BookingResponse getBookingById(Long id);

    List<BookingResponse> getAllBookings();

    List<BookingResponse> getBookingsByUser(Long userId);

    BookingResponse cancelBooking(Long id);

    void deleteBooking(Long id);
}