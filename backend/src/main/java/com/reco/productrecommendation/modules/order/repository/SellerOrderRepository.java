package com.reco.productrecommendation.modules.order.repository;

import com.reco.productrecommendation.modules.order.entity.SellerOrder;
import com.reco.productrecommendation.modules.order.entity.SellerOrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SellerOrderRepository extends JpaRepository<SellerOrder, Long> {

    @EntityGraph(attributePaths = {"order", "vendor", "items", "items.product"})
    Page<SellerOrder> findAllByVendorId(Long vendorId, Pageable pageable);

    @EntityGraph(attributePaths = {"order", "vendor", "items", "items.product"})
    Optional<SellerOrder> findByIdAndVendorId(Long id, Long vendorId);

    long countByOrderId(Long orderId);

    long countByOrderIdAndStatus(Long orderId, SellerOrderStatus status);
}