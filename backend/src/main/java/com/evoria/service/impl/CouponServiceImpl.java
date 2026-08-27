package com.evoria.service.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.evoria.dto.request.CouponRequest;
import com.evoria.dto.response.CouponResponse;
import com.evoria.entity.Coupon;
import com.evoria.exception.DuplicateResourceException;
import com.evoria.exception.ResourceNotFoundException;
import com.evoria.mapper.CouponMapper;
import com.evoria.repository.CouponRepository;
import com.evoria.service.CouponService;

@Service
public class CouponServiceImpl implements CouponService {

    private final CouponRepository couponRepository;

    public CouponServiceImpl(CouponRepository couponRepository) {
        this.couponRepository = couponRepository;
    }

    @Override
    public CouponResponse createCoupon(CouponRequest request) {

        if (couponRepository.existsByCouponCode(request.getCouponCode())) {
            throw new DuplicateResourceException("Coupon code already exists");
        }

        Coupon coupon = CouponMapper.toEntity(request);

        Coupon savedCoupon = couponRepository.save(coupon);

        return CouponMapper.toResponse(savedCoupon);
    }

    @Override
    public CouponResponse updateCoupon(Long id, CouponRequest request) {

        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Coupon not found"));

        coupon.setCouponCode(request.getCouponCode());
        coupon.setDiscountPercentage(request.getDiscountPercentage());
        coupon.setExpiryDate(request.getExpiryDate());
        coupon.setMinimumPurchaseAmount(request.getMinimumPurchaseAmount());
        coupon.setActive(request.isActive());

        Coupon updatedCoupon = couponRepository.save(coupon);

        return CouponMapper.toResponse(updatedCoupon);
    }
    @Override
    public void deleteCoupon(Long id) {

        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Coupon not found"));

        couponRepository.delete(coupon);
    }

    @Override
    public CouponResponse getCouponById(Long id) {

        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Coupon not found"));

        return CouponMapper.toResponse(coupon);
    }

    @Override
    public List<CouponResponse> getAllCoupons() {

        return couponRepository.findAll()
                .stream()
                .map(CouponMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public CouponResponse getCouponByCode(String couponCode) {

        Coupon coupon = couponRepository.findByCouponCode(couponCode)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Coupon not found"));

        return CouponMapper.toResponse(coupon);
    }
}