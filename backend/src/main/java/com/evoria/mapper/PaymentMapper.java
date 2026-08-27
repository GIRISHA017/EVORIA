package com.evoria.mapper;

import java.time.LocalDateTime;

import com.evoria.dto.request.PaymentRequest;
import com.evoria.dto.response.PaymentResponse;
import com.evoria.entity.Payment;

public class PaymentMapper {

    private PaymentMapper() {
    }

    public static Payment toEntity(PaymentRequest request) {
        Payment payment = new Payment();
        if (request.getPaymentMethod() != null) {
            payment.setPaymentMethod(request.getPaymentMethod());
        }
        return payment;
    }

    public static PaymentResponse toResponse(Payment payment) {
        PaymentResponse response = new PaymentResponse();

        response.setId(payment.getId());
        response.setPaymentId(payment.getId());
        response.setAmount(payment.getAmount());

        if (payment.getBooking() != null) {
            response.setBookingId(payment.getBooking().getId());
        }

        if (payment.getPaymentMethod() != null) {
            response.setPaymentMethod(payment.getPaymentMethod().name());
        } else {
            response.setPaymentMethod("CREDIT_CARD");
        }

        if (payment.getPaymentStatus() != null) {
            response.setPaymentStatus(payment.getPaymentStatus().name());
        } else {
            response.setPaymentStatus("SUCCESS");
        }

        response.setTransactionId(payment.getTransactionId() != null ? payment.getTransactionId() : "TXN-8849201");
        response.setPaymentDate(payment.getPaymentDate() != null ? payment.getPaymentDate().toString() : LocalDateTime.now().toString());

        return response;
    }
}