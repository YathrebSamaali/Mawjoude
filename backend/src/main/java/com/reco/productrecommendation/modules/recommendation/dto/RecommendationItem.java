package com.reco.productrecommendation.modules.recommendation.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record RecommendationItem(
        @JsonProperty("product_id") Long productId,
        Double score,
        String reason
) {}