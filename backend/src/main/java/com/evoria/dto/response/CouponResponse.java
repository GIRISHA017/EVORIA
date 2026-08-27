package com.evoria.dto.response;

import java.time.LocalDate;

public class CouponResponse {

    private Long couponId;
    private String couponCode;
    private Double discountPercentage;
    private LocalDate expiryDate;
    private Double minimumPurchaseAmount;
    private boolean active;

    public CouponResponse() {
        super();
    }

    public CouponResponse(Long couponId, String couponCode,
                          Double discountPercentage,
                          LocalDate expiryDate,
                          Double minimumPurchaseAmount,
                          boolean active) {
        super();
        this.couponId = couponId;
        this.couponCode = couponCode;
        this.discountPercentage = discountPercentage;
        this.expiryDate = expiryDate;
        this.minimumPurchaseAmount = minimumPurchaseAmount;
        this.active = active;
    }

    public Long getCouponId() {
        return couponId;
    }

    public void setCouponId(Long couponId) {
        this.couponId = couponId;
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