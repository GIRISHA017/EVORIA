package com.evoria.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.evoria.dto.request.CouponRequest;
import com.evoria.dto.response.CouponResponse;
import com.evoria.service.CouponService;

@RestController
@RequestMapping("/coupons")
public class CouponController {

    private final CouponService couponService;

    public CouponController(CouponService couponService) {
        this.couponService = couponService;
    }

    // USER, ADMIN and ORGANIZER can create coupons
    @PostMapping
    @PreAuthorize("hasAnyRole('USER','ADMIN','ORGANIZER')")
    public CouponResponse createCoupon(@RequestBody CouponRequest request) {
        return couponService.createCoupon(request);
    }

    // Everyone can view all coupons
    @GetMapping
    public List<CouponResponse> getAllCoupons() {
        return couponService.getAllCoupons();
    }

    // Everyone can view coupon by ID
    @GetMapping("/{id}")
    public CouponResponse getCouponById(@PathVariable Long id) {
        return couponService.getCouponById(id);
    }

    // Everyone can view coupon by code
    @GetMapping("/code/{couponCode}")
    public CouponResponse getCouponByCode(@PathVariable String couponCode) {
        return couponService.getCouponByCode(couponCode);
    }

    // ADMIN and ORGANIZER can update coupons
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ORGANIZER')")
    public CouponResponse updateCoupon(@PathVariable Long id,
                                       @RequestBody CouponRequest request) {
        return couponService.updateCoupon(id, request);
    }

    // ADMIN and ORGANIZER can delete coupons
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ORGANIZER')")
    public String deleteCoupon(@PathVariable Long id) {
        couponService.deleteCoupon(id);
        return "Coupon deleted successfully";
    }
}