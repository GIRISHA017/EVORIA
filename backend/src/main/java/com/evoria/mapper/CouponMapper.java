package com.evoria.mapper;

import com.evoria.dto.request.CouponRequest;
import com.evoria.dto.response.CouponResponse;
import com.evoria.entity.Coupon;

public class CouponMapper {

    private CouponMapper() {
    }

    public static Coupon toEntity(CouponRequest request) {

        Coupon coupon = new Coupon();

        coupon.setCouponCode(request.getCouponCode());
        coupon.setDiscountPercentage(request.getDiscountPercentage());
        coupon.setExpiryDate(request.getExpiryDate());
        coupon.setMinimumPurchaseAmount(request.getMinimumPurchaseAmount());
        coupon.setActive(request.isActive());

        return coupon;
    }

    public static CouponResponse toResponse(Coupon coupon) {

        CouponResponse response = new CouponResponse();

        response.setCouponId(coupon.getId());
        response.setCouponCode(coupon.getCouponCode());
        response.setDiscountPercentage(coupon.getDiscountPercentage());
        response.setExpiryDate(coupon.getExpiryDate());
        response.setMinimumPurchaseAmount(coupon.getMinimumPurchaseAmount());
        response.setActive(coupon.isActive());

        return response;
    }
}