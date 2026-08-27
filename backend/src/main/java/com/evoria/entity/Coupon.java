package com.evoria.entity;

import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "coupons")
public class Coupon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true,nullable = false)
    private String couponCode;

    private Double discountPercentage;

    private LocalDate expiryDate;

    private Double minimumPurchaseAmount;

    private boolean active;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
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

	public Coupon() {
		super();
		// TODO Auto-generated constructor stub
	}

	public Coupon(Long id, String couponCode, Double discountPercentage, LocalDate expiryDate,
			Double minimumPurchaseAmount, boolean active) {
		super();
		this.id = id;
		this.couponCode = couponCode;
		this.discountPercentage = discountPercentage;
		this.expiryDate = expiryDate;
		this.minimumPurchaseAmount = minimumPurchaseAmount;
		this.active = active;
	}

}