package com.reco.productrecommendation.modules.logistics.dto;

import jakarta.validation.constraints.NotBlank;

public record DeliveryWebhookRequest(
        @NotBlank String trackingNumber,
        @NotBlank String status,
        String eventId,
        String failureReason
) {}