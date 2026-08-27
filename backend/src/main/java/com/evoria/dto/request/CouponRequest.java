package com.evoria.dto.request;

import java.time.LocalDate;

public class CouponRequest {

    private String couponCode;
    private Double discountPercentage;
    private LocalDate expiryDate;
    private Double minimumPurchaseAmount;
    private boolean active;

    public CouponRequest() {
        super();
    }

    public CouponRequest(String couponCode, Double discountPercentage,
                         LocalDate expiryDate,
                         Double minimumPurchaseAmount,
                         boolean active) {
        super();
        this.couponCode = couponCode;
        this.discountPercentage = discountPercentage;
        this.expiryDate = expiryDate;
        this.minimumPurchaseAmount = minimumPurchaseAmount;
        this.active = active;
    }

    public String getCouponCode() {
        return couponCode;
    }

    public void setCouponCode(String couponCode) {
        this.couponCode = couponCode;
    }

    public Double getDiscountPercentage() {
        return discountPercentage;
    }

    public void setDiscountPercentage(Double discountPercentage) {
        this.discountPercentage = discountPercentage;
    }

    public LocalDate getExpiryDate() {
        return expiryDate;
    }

    public void setExpiryDate(LocalDate expiryDate) {
        this.expiryDate = expiryDate;
    }

    public Double getMinimumPurchaseAmount() {
        return minimumPurchaseAmount;
    }

    public void setMinimumPurchaseAmount(Double minimumPurchaseAmount) {
        this.minimumPurchaseAmount = minimumPurchaseAmount;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}