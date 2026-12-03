package com.reco.productrecommendation.modules.coupon.service;

import com.reco.productrecommendation.exceptions.BadRequestException;
import com.reco.productrecommendation.exceptions.ResourceNotFoundException;
import com.reco.productrecommendation.modules.coupon.dto.CouponDTO;
import com.reco.productrecommendation.modules.coupon.entity.Coupon;
import com.reco.productrecommendation.modules.coupon.mapper.CouponMapper;
import com.reco.productrecommendation.modules.coupon.repository.CouponRepository;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class CouponService {

    private final CouponRepository couponRepository;
    private final CouponMapper couponMapper;

    public CouponService(CouponRepository couponRepository, CouponMapper couponMapper) {
        this.couponRepository = couponRepository;
        this.couponMapper = couponMapper;
    }

    public CouponDTO createCoupon(CouponDTO couponDTO) {
        validateCouponInput(couponDTO);

        if (couponRepository.findByCode(couponDTO.getCode()).isPresent()) {
            throw new BadRequestException("Un coupon avec ce code existe déjà");
        }

        Coupon coupon = couponMapper.toEntity(couponDTO);
        coupon.setActive(true);
        coupon.setUsedCount(0);
        
        // Set vendor if provided
        if (couponDTO.getVendorId() != null) {
            Vendor vendor = new Vendor();
            vendor.setId(couponDTO.getVendorId());
            coupon.setVendor(vendor);
        }

        Coupon savedCoupon = couponRepository.save(coupon);
        return couponMapper.toDTO(savedCoupon);
    }

    @Transactional(readOnly = true)
    public CouponDTO getCouponById(Long id) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon non trouvé avec l'ID: " + id));
        return couponMapper.toDTO(coupon);
    }

    @Transactional(readOnly = true)
    public CouponDTO getCouponByCode(String code) {
        Coupon coupon = couponRepository.findByCode(code)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon non trouvé avec le code: " + code));
        return couponMapper.toDTO(coupon);
    }

    @Transactional(readOnly = true)
    public List<CouponDTO> getAllCoupons() {
        return couponRepository.findAll().stream()
                .map(couponMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CouponDTO> getActiveCoupons() {
        LocalDateTime now = LocalDateTime.now();
        return couponRepository.findActiveCoupons(now).stream()
                .map(couponMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CouponDTO> getAvailableCoupons() {
        LocalDateTime now = LocalDateTime.now();
        return couponRepository.findAvailableCoupons(now).stream()
                .map(couponMapper::toDTO)
                .toList();
    }

    public CouponDTO updateCoupon(Long id, CouponDTO couponDTO) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon non trouvé avec l'ID: " + id));

        validateCouponInput(couponDTO);

        if (!coupon.getCode().equalsIgnoreCase(couponDTO.getCode())) {
            if (couponRepository.findByCode(couponDTO.getCode()).isPresent()) {
                throw new BadRequestException("Un coupon avec ce code existe déjà");
            }
        }

        coupon.setCode(couponDTO.getCode());
        coupon.setType(couponDTO.getType());
        coupon.setValue(couponDTO.getValue());
        coupon.setMinOrder(couponDTO.getMinOrder());
        coupon.setMaxDiscount(couponDTO.getMaxDiscount());
        coupon.setUsageLimit(couponDTO.getUsageLimit());
        coupon.setStartDate(couponDTO.getStartDate());
        coupon.setEndDate(couponDTO.getEndDate());
        coupon.setDescription(couponDTO.getDescription());
        coupon.setApplicableProducts(couponDTO.getApplicableProducts());
        coupon.setApplicableCategories(couponDTO.getApplicableCategories());
        coupon.setActive(couponDTO.isActive());

        Coupon savedCoupon = couponRepository.save(coupon);
        return couponMapper.toDTO(savedCoupon);
    }

    public CouponDTO activateCoupon(Long id) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon non trouvé avec l'ID: " + id));

        coupon.setActive(true);
        Coupon savedCoupon = couponRepository.save(coupon);
        return couponMapper.toDTO(savedCoupon);
    }

    public CouponDTO deactivateCoupon(Long id) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon non trouvé avec l'ID: " + id));

        coupon.setActive(false);
        Coupon savedCoupon = couponRepository.save(coupon);
        return couponMapper.toDTO(savedCoupon);
    }

    public void deleteCoupon(Long id) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon non trouvé avec l'ID: " + id));
        couponRepository.delete(coupon);
    }

    public CouponDTO validateCoupon(String code, BigDecimal orderAmount) {
        LocalDateTime now = LocalDateTime.now();
        Coupon coupon = couponRepository.findActiveCouponByCode(code.toUpperCase(), now)
                .orElse(null);

        if (coupon == null) {
            throw new BadRequestException("Code promo invalide ou expiré");
        }

        if (!coupon.isValidForOrder(orderAmount)) {
            if (coupon.getMinOrder() != null && (orderAmount == null || orderAmount.compareTo(coupon.getMinOrder()) < 0)) {
                throw new BadRequestException("Le montant minimum pour ce code est de " + coupon.getMinOrder() + " TND");
            }
            if (coupon.getUsageLimit() != null && coupon.getUsedCount() >= coupon.getUsageLimit()) {
                throw new BadRequestException("Ce coupon a atteint sa limite d'utilisation");
            }
            throw new BadRequestException("Code promo invalide");
        }

        return couponMapper.toDTO(coupon);
    }

    public CouponDTO useCoupon(String code) {
        LocalDateTime now = LocalDateTime.now();
        Coupon coupon = couponRepository.findActiveCouponByCode(code.toUpperCase(), now)
                .orElseThrow(() -> new BadRequestException("Code promo invalide ou expiré"));

        if (!coupon.isValid()) {
            throw new BadRequestException("Code promo invalide ou expiré");
        }

        if (coupon.getUsageLimit() != null && coupon.getUsedCount() >= coupon.getUsageLimit()) {
            throw new BadRequestException("Ce coupon a atteint sa limite d'utilisation");
        }

        coupon.incrementUsage();
        Coupon savedCoupon = couponRepository.save(coupon);
        return couponMapper.toDTO(savedCoupon);
    }

    public BigDecimal calculateDiscount(String code, BigDecimal orderAmount) {
        CouponDTO couponDTO = validateCoupon(code, orderAmount);
        Coupon coupon = couponRepository.findById(couponDTO.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Coupon non trouvé"));

        return coupon.calculateDiscount(orderAmount);
    }

    @Transactional(readOnly = true)
    public long getActiveCouponCount() {
        return couponRepository.countActiveCoupons();
    }

    @Transactional(readOnly = true)
    public Page<CouponDTO> getVendorCoupons(Long vendorId, Pageable pageable) {
        Page<Coupon> coupons = couponRepository.findByVendorId(vendorId, pageable);
        return coupons.map(couponMapper::toDTO);
    }

    @Transactional(readOnly = true)
    public Page<CouponDTO> getAllCoupons(Pageable pageable) {
        Page<Coupon> coupons = couponRepository.findAll(pageable);
        return coupons.map(couponMapper::toDTO);
    }

    @Transactional(readOnly = true)
    public Page<CouponDTO> getActiveCoupons(Pageable pageable) {
        LocalDateTime now = LocalDateTime.now();
        Page<Coupon> coupons = couponRepository.findActiveCoupons(now, pageable);
        return coupons.map(couponMapper::toDTO);
    }

    @Transactional(readOnly = true)
    public Page<CouponDTO> getAvailableCoupons(Pageable pageable) {
        LocalDateTime now = LocalDateTime.now();
        Page<Coupon> coupons = couponRepository.findAvailableCoupons(now, pageable);
        return coupons.map(couponMapper::toDTO);
    }

    private void validateCouponInput(CouponDTO couponDTO) {
        if (couponDTO.getCode() == null || couponDTO.getCode().trim().isEmpty()) {
            throw new BadRequestException("Le code du coupon est obligatoire");
        }

        if (couponDTO.getType() == null || (!"percentage".equalsIgnoreCase(couponDTO.getType()) && !"fixed".equalsIgnoreCase(couponDTO.getType()))) {
            throw new BadRequestException("Le type doit être 'percentage' ou 'fixed'");
        }

        if (couponDTO.getValue() == null || couponDTO.getValue().signum() <= 0) {
            throw new BadRequestException("La valeur du coupon doit être supérieure à 0");
        }

        if ("percentage".equalsIgnoreCase(couponDTO.getType()) && couponDTO.getValue().compareTo(new BigDecimal("100")) > 0) {
            throw new BadRequestException("Le pourcentage ne peut pas dépasser 100%");
        }

        if (couponDTO.getStartDate() != null && couponDTO.getEndDate() != null) {
            if (couponDTO.getStartDate().isAfter(couponDTO.getEndDate())) {
                throw new BadRequestException("La date de début doit être antérieure à la date de fin");
            }
        }

        if (couponDTO.getUsageLimit() != null && couponDTO.getUsageLimit() <= 0) {
            throw new BadRequestException("La limite d'utilisation doit être supérieure à 0");
        }

        if (couponDTO.getMinOrder() != null && couponDTO.getMinOrder().signum() < 0) {
            throw new BadRequestException("Le montant minimum ne peut pas être négatif");
        }
    }
}
