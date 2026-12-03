package com.reco.productrecommendation.modules.vendor.repository;

import com.reco.productrecommendation.common.enums.VendorStatus;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface VendorRepository extends JpaRepository<Vendor, Long> {

    @Query("SELECT v FROM Vendor v WHERE v.id = :id AND v.deletedAt IS NULL")
    Optional<Vendor> findByIdAndDeletedAtIsNull(@Param("id") Long id);
    
    @Query("SELECT v FROM Vendor v WHERE v.email = :email AND v.deletedAt IS NULL")
    Optional<Vendor> findByEmailAndDeletedAtIsNull(@Param("email") String email);
    
    @Query("SELECT CASE WHEN COUNT(v) > 0 THEN true ELSE false END FROM Vendor v WHERE v.email = :email AND v.deletedAt IS NULL")
    boolean existsByEmailAndDeletedAtIsNull(@Param("email") String email);
    
    @Query("SELECT v FROM Vendor v WHERE v.deletedAt IS NULL")
    Page<Vendor> findAllByDeletedAtIsNull(Pageable pageable);
    
    @Query("SELECT v FROM Vendor v WHERE v.deletedAt IS NULL")
    List<Vendor> findAllByDeletedAtIsNull();
    
    @Query("SELECT v FROM Vendor v WHERE v.isActive = true AND v.deletedAt IS NULL")
    Page<Vendor> findByIsActiveTrueAndDeletedAtIsNull(Pageable pageable);
    
    @Query("SELECT v FROM Vendor v WHERE v.status = :status AND v.deletedAt IS NULL")
    Page<Vendor> findByStatusAndDeletedAtIsNull(@Param("status") VendorStatus status, Pageable pageable);
}
