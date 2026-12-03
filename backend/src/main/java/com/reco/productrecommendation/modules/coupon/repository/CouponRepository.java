package com.reco.productrecommendation.modules.coupon.repository;

import com.reco.productrecommendation.modules.coupon.entity.Coupon;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface CouponRepository extends JpaRepository<Coupon, Long> {

    Optional<Coupon> findByCode(String code);

    List<Coupon> findByActive(boolean active);

    @Query("SELECT c FROM Coupon c WHERE c.active = true AND (c.startDate IS NULL OR c.startDate <= :now) AND (c.endDate IS NULL OR c.endDate >= :now)")
    List<Coupon> findActiveCoupons(@Param("now") LocalDateTime now);

    @Query("SELECT c FROM Coupon c WHERE c.code = :code AND c.active = true AND (c.startDate IS NULL OR c.startDate <= :now) AND (c.endDate IS NULL OR c.endDate >= :now)")
    Optional<Coupon> findActiveCouponByCode(@Param("code") String code, @Param("now") LocalDateTime now);

    @Query("SELECT c FROM Coupon c WHERE c.active = true AND (c.usageLimit IS NULL OR c.usedCount < c.usageLimit) AND (c.startDate IS NULL OR c.startDate <= :now) AND (c.endDate IS NULL OR c.endDate >= :now)")
    List<Coupon> findAvailableCoupons(@Param("now") LocalDateTime now);

    @Query("SELECT COUNT(c) FROM Coupon c WHERE c.active = true")
    long countActiveCoupons();

    @Query("SELECT c FROM Coupon c WHERE c.vendor.id = :vendorId")
    Page<Coupon> findByVendorId(@Param("vendorId") Long vendorId, Pageable pageable);

    @Query("SELECT c FROM Coupon c WHERE c.active = true AND (c.startDate IS NULL OR c.startDate <= :now) AND (c.endDate IS NULL OR c.endDate >= :now)")
    Page<Coupon> findActiveCoupons(@Param("now") LocalDateTime now, Pageable pageable);

    @Query("SELECT c FROM Coupon c WHERE c.active = true AND (c.usageLimit IS NULL OR c.usedCount < c.usageLimit) AND (c.startDate IS NULL OR c.startDate <= :now) AND (c.endDate IS NULL OR c.endDate >= :now)")
    Page<Coupon> findAvailableCoupons(@Param("now") LocalDateTime now, Pageable pageable);

    Page<Coupon> findAll(Pageable pageable);
}
