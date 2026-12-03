package com.reco.productrecommendation.modules.logistics.repository;

import com.reco.productrecommendation.modules.logistics.entity.HubReception;
import com.reco.productrecommendation.modules.logistics.entity.HubReceptionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface HubReceptionRepository extends JpaRepository<HubReception, Long> {

    @EntityGraph(attributePaths = {"sellerOrder", "sellerOrder.order", "sellerOrder.vendor"})
    Page<HubReception> findAllByOrderByCreatedAtDesc(Pageable pageable);

    @EntityGraph(attributePaths = {"sellerOrder", "sellerOrder.order", "sellerOrder.vendor"})
    Optional<HubReception> findBySellerOrderId(Long sellerOrderId);

    long countByStatus(HubReceptionStatus status);
}