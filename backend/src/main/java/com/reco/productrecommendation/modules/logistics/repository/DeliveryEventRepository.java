package com.reco.productrecommendation.modules.logistics.repository;

import com.reco.productrecommendation.modules.logistics.entity.DeliveryEvent;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DeliveryEventRepository extends JpaRepository<DeliveryEvent, Long> {
    boolean existsByDeliveryIdAndEventKey(Long deliveryId, String eventKey);
}