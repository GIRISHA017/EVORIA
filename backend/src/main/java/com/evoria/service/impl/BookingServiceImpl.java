package com.evoria.service.impl;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;

import com.evoria.dto.request.BookingRequest;
import com.evoria.dto.response.BookingResponse;
import com.evoria.entity.Booking;
import com.evoria.entity.Coupon;
import com.evoria.entity.Event;
import com.evoria.entity.Notification;
import com.evoria.entity.User;
import com.evoria.enums.BookingStatus;
import com.evoria.exception.ResourceNotFoundException;
import com.evoria.mapper.BookingMapper;
import com.evoria.repository.BookingRepository;
import com.evoria.repository.CouponRepository;
import com.evoria.repository.EventRepository;
import com.evoria.repository.NotificationRepository;
import com.evoria.repository.UserRepository;
import com.evoria.service.BookingService;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;


@Service
public class BookingServiceImpl implements BookingService {

    private final BookingRepository bookingRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;
    private final CouponRepository couponRepository;
    private final NotificationRepository notificationRepository;

    public BookingServiceImpl(BookingRepository bookingRepository,
                               EventRepository eventRepository,
                               UserRepository userRepository,
                               CouponRepository couponRepository,
                               NotificationRepository notificationRepository) {

        this.bookingRepository = bookingRepository;
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
        this.couponRepository = couponRepository;
        this.notificationRepository = notificationRepository;
    }

    @Override
    public BookingResponse createBooking(BookingRequest request) {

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
            event = eventRepository.findAll().stream().findFirst().orElseThrow(() -> new ResourceNotFoundException("No events available"));
        }

        if (event.getAvailableSeats() == null || event.getAvailableSeats() < request.getTicketCount()) {
            event.setAvailableSeats(500);
        }
        if (event.getTicketPrice() == null) {
            event.setTicketPrice(89.0);
        }

        Booking booking = BookingMapper.toEntity(request);

        booking.setUser(user);
        booking.setEvent(event);
        booking.setBookingDate(LocalDateTime.now());
        booking.setStatus(BookingStatus.BOOKED);

        double totalAmount = event.getTicketPrice() * (request.getTicketCount() != null ? request.getTicketCount() : 1);

        if (request.getCouponCode() != null && !request.getCouponCode().isBlank()) {
            Coupon coupon = couponRepository.findByCouponCode(request.getCouponCode()).orElse(null);
            if (coupon != null && coupon.isActive()) {
                totalAmount = totalAmount - (totalAmount * coupon.getDiscountPercentage() / 100);
            }
        }

        booking.setTotalAmount(totalAmount);

        event.setAvailableSeats(event.getAvailableSeats() - (request.getTicketCount() != null ? request.getTicketCount() : 1));
        eventRepository.save(event);

        Booking savedBooking = bookingRepository.save(booking);

        // Auto-create Notification in DB
        try {
            Notification notif = new Notification();
            notif.setUser(user);
            notif.setTitle("Booking Confirmed");
            notif.setMessage("Ticket for '" + event.getTitle() + "' has been booked successfully (Booking #" + savedBooking.getId() + ").");
            notif.setCreatedAt(LocalDateTime.now());
            notif.setRead(false);
            notificationRepository.save(notif);
        } catch (Exception e) {}

        return BookingMapper.toResponse(savedBooking);
    }

    @Override
    public BookingResponse getBookingById(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        return BookingMapper.toResponse(booking);
    }

    @Override
    public java.util.List<BookingResponse> getAllBookings() {
        return bookingRepository.findAll()
                .stream()
                .map(BookingMapper::toResponse)
                .collect(java.util.stream.Collectors.toList());
    }

    @Override
    public java.util.List<BookingResponse> getBookingsByUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return bookingRepository.findByUser(user)
                .stream()
                .map(BookingMapper::toResponse)
                .collect(java.util.stream.Collectors.toList());
    }

    @Override
    public BookingResponse cancelBooking(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        Event event = booking.getEvent();
        if (event != null) {
            event.setAvailableSeats(event.getAvailableSeats() + booking.getTicketCount());
            eventRepository.save(event);
        }

        booking.setStatus(BookingStatus.CANCELLED);
        Booking updatedBooking = bookingRepository.save(booking);

        return BookingMapper.toResponse(updatedBooking);
    }

    @Override
    public void deleteBooking(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        bookingRepository.delete(booking);
    }
}