package com.evoria.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.evoria.dto.request.BookingRequest;
import com.evoria.dto.response.BookingResponse;
import com.evoria.service.BookingService;

@RestController
@RequestMapping("/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // USER, ORGANIZER and ADMIN can book events
    @PostMapping
    @PreAuthorize("hasAnyRole('USER','ADMIN','ORGANIZER')")
    public BookingResponse createBooking(@RequestBody BookingRequest request) {
        return bookingService.createBooking(request);
    }

    // ADMIN and ORGANIZER can view all bookings
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','ORGANIZER')")
    public List<BookingResponse> getAllBookings() {
        return bookingService.getAllBookings();
    }

    // USER, ORGANIZER and ADMIN can view booking by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('USER','ADMIN','ORGANIZER')")
    public BookingResponse getBookingById(@PathVariable Long id) {
        return bookingService.getBookingById(id);
    }

    // USER, ORGANIZER and ADMIN can view bookings of a user
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('USER','ADMIN','ORGANIZER')")
    public List<BookingResponse> getBookingsByUser(@PathVariable Long userId) {
        return bookingService.getBookingsByUser(userId);
    }

    // USER, ORGANIZER and ADMIN can cancel bookings
    @PutMapping("/cancel/{id}")
    @PreAuthorize("hasAnyRole('USER','ADMIN','ORGANIZER')")
    public BookingResponse cancelBooking(@PathVariable Long id) {
        return bookingService.cancelBooking(id);
    }

    // ADMIN and ORGANIZER can delete bookings
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ORGANIZER')")
    public String deleteBooking(@PathVariable Long id) {
        bookingService.deleteBooking(id);
        return "Booking deleted successfully";
    }
}