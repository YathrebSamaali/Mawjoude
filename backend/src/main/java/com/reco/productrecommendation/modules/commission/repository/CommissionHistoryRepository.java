package com.reco.productrecommendation.modules.commission.repository;

import com.reco.productrecommendation.modules.commission.entity.CommissionHistory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommissionHistoryRepository extends JpaRepository<CommissionHistory, Long> {
    List<CommissionHistory> findByVendorId(Long vendorId);
    Page<CommissionHistory> findByVendorId(Long vendorId, Pageable pageable);
    List<CommissionHistory> findByOrderId(Long orderId);
    List<CommissionHistory> findByPaymentStatus(String paymentStatus);
    Page<CommissionHistory> findAll(Pageable pageable);
}
