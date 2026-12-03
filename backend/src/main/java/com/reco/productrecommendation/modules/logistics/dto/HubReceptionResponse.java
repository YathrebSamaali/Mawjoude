package com.reco.productrecommendation.modules.logistics.dto;

import com.reco.productrecommendation.modules.logistics.entity.HubReception;

import java.time.LocalDateTime;

public record HubReceptionResponse(
        Long id,
        Long orderId,
        Long sellerOrderId,
        Long vendorId,
        String vendorName,
        int quantityExpected,
        int quantityReceived,
        String status,
        Long receivedBy,
        LocalDateTime receivedAt,
        String notes
) {
    public static HubReceptionResponse from(HubReception reception) {
        return new HubReceptionResponse(
                reception.getId(),
                reception.getSellerOrder().getOrder().getId(),
                reception.getSellerOrder().getId(),
                reception.getSellerOrder().getVendor().getId(),
                reception.getSellerOrder().getVendor().getBusinessName(),
                reception.getQuantityExpected(),
                reception.getQuantityReceived(),
                reception.getStatus().name(),
                reception.getReceivedBy(),
                reception.getReceivedAt(),
                reception.getNotes()
        );
    }
}