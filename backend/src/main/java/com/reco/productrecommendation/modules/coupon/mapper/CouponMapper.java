package com.reco.productrecommendation.modules.coupon.mapper;

import com.reco.productrecommendation.modules.coupon.dto.CouponDTO;
import com.reco.productrecommendation.modules.coupon.entity.Coupon;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import org.springframework.stereotype.Component;

@Component
public class CouponMapper {

    public CouponDTO toDTO(Coupon coupon) {
        if (coupon == null) return null;
        
        CouponDTO dto = new CouponDTO();
        dto.setId(coupon.getId());
        dto.setCode(coupon.getCode());
        dto.setType(coupon.getType());
        dto.setValue(coupon.getValue());
        dto.setMinOrder(coupon.getMinOrder());
        dto.setMaxDiscount(coupon.getMaxDiscount());
        dto.setUsageLimit(coupon.getUsageLimit());
        dto.setUsedCount(coupon.getUsedCount());
        dto.setStartDate(coupon.getStartDate());
        dto.setEndDate(coupon.getEndDate());
        dto.setDescription(coupon.getDescription());
        dto.setApplicableProducts(coupon.getApplicableProducts());
        dto.setApplicableCategories(coupon.getApplicableCategories());
        dto.setActive(coupon.isActive());
        dto.setVendorId(coupon.getVendor() != null ? coupon.getVendor().getId() : null);
        dto.setCreatedAt(coupon.getCreatedAt());
        dto.setUpdatedAt(coupon.getUpdatedAt());
        
        return dto;
    }

    public Coupon toEntity(CouponDTO dto) {
        if (dto == null) return null;
        
        Coupon coupon = new Coupon();
        coupon.setId(dto.getId());
        coupon.setCode(dto.getCode());
        coupon.setType(dto.getType());
        coupon.setValue(dto.getValue());
        coupon.setMinOrder(dto.getMinOrder());
        coupon.setMaxDiscount(dto.getMaxDiscount());
        coupon.setUsageLimit(dto.getUsageLimit());
        coupon.setUsedCount(dto.getUsedCount());
        coupon.setStartDate(dto.getStartDate());
        coupon.setEndDate(dto.getEndDate());
        coupon.setDescription(dto.getDescription());
        coupon.setApplicableProducts(dto.getApplicableProducts());
        coupon.setApplicableCategories(dto.getApplicableCategories());
        coupon.setActive(dto.isActive());
        
        // Set vendor if provided
        if (dto.getVendorId() != null) {
            Vendor vendor = new Vendor();
            vendor.setId(dto.getVendorId());
            coupon.setVendor(vendor);
        }
        
        return coupon;
    }
}
