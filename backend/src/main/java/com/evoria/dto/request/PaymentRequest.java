package com.evoria.dto.request;

import com.evoria.enums.PaymentMethod;

public class PaymentRequest {

    private Long bookingId;

    private PaymentMethod paymentMethod;

	public Long getBookingId() {
		return bookingId;
	}

	public void setBookingId(Long bookingId) {
		this.bookingId = bookingId;
	}

	public PaymentMethod getPaymentMethod() {
		return paymentMethod;
	}

	public void setPaymentMethod(PaymentMethod paymentMethod) {
		this.paymentMethod = paymentMethod;
	}

	public PaymentRequest(Long bookingId, PaymentMethod paymentMethod) {
		super();
		this.bookingId = bookingId;
		this.paymentMethod = paymentMethod;
	}

	public PaymentRequest() {
		super();
		// TODO Auto-generated constructor stub
	}

   
}