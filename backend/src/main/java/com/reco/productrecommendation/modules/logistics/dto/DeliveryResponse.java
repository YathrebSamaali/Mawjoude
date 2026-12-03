package com.reco.productrecommendation.modules.logistics.dto;

import com.reco.productrecommendation.modules.logistics.entity.Delivery;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DeliveryResponse(Long id, Long orderId, Long deliveryCompanyId, String deliveryCompanyName,
                               String trackingNumber, String status, BigDecimal shippingFee, BigDecimal codAmount,
                               String failureReason, LocalDateTime createdAt) {
    public static DeliveryResponse from(Delivery delivery) {
        return new DeliveryResponse(delivery.getId(), delivery.getOrder().getId(),
                delivery.getDeliveryCompany().getId(), delivery.getDeliveryCompany().getName(),
                delivery.getTrackingNumber(), delivery.getStatus().name(), delivery.getShippingFee(),
                delivery.getCodAmount(), delivery.getFailureReason(), delivery.getCreatedAt());
    }
}