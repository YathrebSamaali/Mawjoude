package com.reco.productrecommendation.modules.commission.repository;

import com.reco.productrecommendation.modules.commission.entity.PlatformCommissionConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PlatformCommissionConfigRepository extends JpaRepository<PlatformCommissionConfig, Long> {
    Optional<PlatformCommissionConfig> findByIsActiveTrue();
}
