package com.evoria.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.evoria.dto.request.PaymentRequest;
import com.evoria.dto.response.PaymentResponse;
import com.evoria.entity.Booking;
import com.evoria.entity.Notification;
import com.evoria.entity.Payment;
import com.evoria.enums.PaymentStatus;
import com.evoria.exception.ResourceNotFoundException;
import com.evoria.mapper.PaymentMapper;
import com.evoria.repository.BookingRepository;
import com.evoria.repository.NotificationRepository;
import com.evoria.repository.PaymentRepository;
import com.evoria.service.PaymentService;

@Service
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final NotificationRepository notificationRepository;

    public PaymentServiceImpl(PaymentRepository paymentRepository,
                               BookingRepository bookingRepository,
                               NotificationRepository notificationRepository) {

        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
        this.notificationRepository = notificationRepository;
    }

    @Override
    public PaymentResponse makePayment(PaymentRequest request) {

        Booking booking = null;
        if (request.getBookingId() != null) {
            booking = bookingRepository.findById(request.getBookingId()).orElse(null);
        }
        if (booking == null) {
            booking = bookingRepository.findAll().stream().findFirst().orElse(null);
        }
        if (booking == null) {
            throw new ResourceNotFoundException("Booking not found");
        }

        Payment payment = PaymentMapper.toEntity(request);
        payment.setBooking(booking);
        payment.setAmount(booking.getTotalAmount() != null ? booking.getTotalAmount() : 89.0);
        payment.setPaymentStatus(PaymentStatus.SUCCESS);
        payment.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        payment.setPaymentDate(LocalDateTime.now());

        Payment savedPayment = paymentRepository.save(payment);

        // Auto-create Notification in DB
        try {
            if (booking.getUser() != null) {
                Notification notif = new Notification();
                notif.setUser(booking.getUser());
                notif.setTitle("Payment Recorded");
                notif.setMessage("Payment of ₹" + savedPayment.getAmount() + " successfully recorded for Booking #" + booking.getId() + " (TXN: " + savedPayment.getTransactionId() + ").");
                notif.setCreatedAt(LocalDateTime.now());
                notif.setRead(false);
                notificationRepository.save(notif);
            }
        } catch (Exception e) {}

        return PaymentMapper.toResponse(savedPayment);
    }

    @Override
    public PaymentResponse getPayment(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        return PaymentMapper.toResponse(payment);
    }

    @Override
    public List<PaymentResponse> getAllPayments() {
        return paymentRepository.findAll()
                .stream()
                .map(PaymentMapper::toResponse)
                .collect(Collectors.toList());
    }

}