package com.evoria.service;

import java.util.List;

import com.evoria.dto.request.CouponRequest;
import com.evoria.dto.response.CouponResponse;

public interface CouponService {

    CouponResponse createCoupon(CouponRequest request);

    CouponResponse updateCoupon(Long id, CouponRequest request);

    void deleteCoupon(Long id);

    CouponResponse getCouponById(Long id);

    List<CouponResponse> getAllCoupons();

    CouponResponse getCouponByCode(String couponCode);
}