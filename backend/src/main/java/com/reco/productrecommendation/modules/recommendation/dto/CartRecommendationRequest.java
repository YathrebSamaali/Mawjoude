package com.reco.productrecommendation.modules.recommendation.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record CartRecommendationRequest(
        @NotEmpty List<Long> productIds,
        @Min(1) @Max(50) Integer topK
) {
    public int resolvedTopK() {
        return topK == null ? 10 : topK;
    }
}