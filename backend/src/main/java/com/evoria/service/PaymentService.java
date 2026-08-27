package com.evoria.service;

import java.util.List;

import com.evoria.dto.request.PaymentRequest;
import com.evoria.dto.response.PaymentResponse;

public interface PaymentService {

    PaymentResponse makePayment(PaymentRequest request);

    PaymentResponse getPayment(Long paymentId);

    List<PaymentResponse> getAllPayments();
}