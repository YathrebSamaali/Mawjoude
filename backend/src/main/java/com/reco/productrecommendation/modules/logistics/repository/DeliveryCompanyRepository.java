package com.reco.productrecommendation.modules.logistics.repository;

import com.reco.productrecommendation.modules.logistics.entity.DeliveryCompany;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DeliveryCompanyRepository extends JpaRepository<DeliveryCompany, Long> {
    Optional<DeliveryCompany> findByIdAndActiveTrue(Long id);
}