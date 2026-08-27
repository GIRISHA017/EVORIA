package com.evoria.dto.response;

public class PaymentResponse {

    private Long id;
    private Long paymentId;
    private Long bookingId;
    private Double amount;
    private String paymentMethod;
    private String paymentStatus;
    private String transactionId;
    private String paymentDate;

    public PaymentResponse() {}

    public Long getId() {
        return id != null ? id : paymentId;
    }

    public void setId(Long id) {
        this.id = id;
        if (this.paymentId == null) this.paymentId = id;
    }

    public Long getPaymentId() {
        return paymentId != null ? paymentId : id;
    }

    public void setPaymentId(Long paymentId) {
        this.paymentId = paymentId;
        if (this.id == null) this.id = paymentId;
    }

    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }

    public Double getAmount() { return amount; }
    public void setAmount(Double amount) { this.amount = amount; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }

    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }

    public String getPaymentDate() { return paymentDate; }
    public void setPaymentDate(String paymentDate) { this.paymentDate = paymentDate; }
}