package com.reco.productrecommendation.modules.logistics.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record HubReceptionRequest(
        @NotNull @PositiveOrZero Integer quantityReceived,
        String notes
) {}