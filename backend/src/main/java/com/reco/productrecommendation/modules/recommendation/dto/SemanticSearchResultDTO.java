package com.reco.productrecommendation.modules.recommendation.dto;

import com.reco.productrecommendation.modules.product.dto.ProductResponseDTO;

import java.util.List;

public record SemanticSearchResultDTO(
        String query,
        List<Item> results
) {
    public record Item(
            ProductResponseDTO product,
            Double score,
            String reason
    ) {}
}