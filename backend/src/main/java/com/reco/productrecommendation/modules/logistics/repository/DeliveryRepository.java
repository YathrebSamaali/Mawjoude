package com.reco.productrecommendation.modules.logistics.repository;

import com.reco.productrecommendation.modules.logistics.entity.Delivery;
import com.reco.productrecommendation.modules.logistics.entity.DeliveryStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DeliveryRepository extends JpaRepository<Delivery, Long> {
    @EntityGraph(attributePaths = {"order", "deliveryCompany"})
    Page<Delivery> findAllByOrderByCreatedAtDesc(Pageable pageable);
    @EntityGraph(attributePaths = {"order", "deliveryCompany"})
    Page<Delivery> findAllByStatusOrderByCreatedAtDesc(DeliveryStatus status, Pageable pageable);
    @EntityGraph(attributePaths = {"order", "deliveryCompany"})
    Optional<Delivery> findByOrderId(Long orderId);
    Optional<Delivery> findByTrackingNumber(String trackingNumber);
    boolean existsByOrderId(Long orderId);
}