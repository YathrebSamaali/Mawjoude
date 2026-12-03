package com.reco.productrecommendation.modules.logistics.dto;

import jakarta.validation.constraints.NotNull;

public record CreateDeliveryRequest(@NotNull Long deliveryCompanyId) {}