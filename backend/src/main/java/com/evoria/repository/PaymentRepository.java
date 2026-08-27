package com.evoria.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.evoria.entity.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByBookingId(Long bookingId);

    List<Payment> findByBookingEventOrganizerId(Long organizerId);

}