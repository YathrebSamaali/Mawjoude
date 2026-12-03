package com.reco.productrecommendation.modules.recommendation.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public record SemanticSearchResponse(
        List<SemanticSearchItem> results,
        String query
) {
    public record SemanticSearchItem(
            @JsonProperty("product_id") Long productId,
            Double score,
            String reason
    ) {}
}