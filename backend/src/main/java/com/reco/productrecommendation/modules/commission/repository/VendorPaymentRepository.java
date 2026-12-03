package com.reco.productrecommendation.modules.commission.repository;

import com.reco.productrecommendation.modules.commission.entity.VendorPayment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VendorPaymentRepository extends JpaRepository<VendorPayment, Long> {
    List<VendorPayment> findByVendorId(Long vendorId);
    Page<VendorPayment> findByVendorId(Long vendorId, Pageable pageable);
    List<VendorPayment> findByPaymentStatus(String paymentStatus);
    Page<VendorPayment> findByPaymentStatus(String paymentStatus, Pageable pageable);
    Page<VendorPayment> findAll(Pageable pageable);
}
