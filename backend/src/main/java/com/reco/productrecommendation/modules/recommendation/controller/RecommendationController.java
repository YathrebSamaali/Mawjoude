package com.reco.productrecommendation.modules.recommendation.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.product.dto.ProductResponseDTO;
import com.reco.productrecommendation.modules.recommendation.dto.CartRecommendationRequest;
import com.reco.productrecommendation.modules.recommendation.dto.SemanticSearchResultDTO;
import com.reco.productrecommendation.modules.recommendation.service.RecommendationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@Validated
public class RecommendationController {
    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @GetMapping("/recommendations/user/{userId}")
    public ResponseEntity<ApiResponse<List<ProductResponseDTO>>> user(@PathVariable Long userId,
                                                                       @RequestParam(defaultValue = "10") @Min(1) @Max(50) int topK) {
        return success(recommendationService.userRecommendations(userId, topK));
    }

    @GetMapping("/recommendations/product/{productId}")
    public ResponseEntity<ApiResponse<List<ProductResponseDTO>>> product(@PathVariable Long productId,
                                                                          @RequestParam(defaultValue = "10") @Min(1) @Max(50) int topK) {
        return success(recommendationService.productRecommendations(productId, topK));
    }

        @GetMapping("/recommendations/popular")
        public ResponseEntity<ApiResponse<List<ProductResponseDTO>>> popular(
            @RequestParam(defaultValue = "10") @Min(1) @Max(50) int topK) {
        return success(recommendationService.popularRecommendations(topK));
    }

        @GetMapping("/recommendations/trending")
        public ResponseEntity<ApiResponse<List<ProductResponseDTO>>> trending(
            @RequestParam(defaultValue = "10") @Min(1) @Max(50) int topK) {
        return success(recommendationService.trendingRecommendations(topK));
    }

    @PostMapping("/cart")
    public ResponseEntity<ApiResponse<List<ProductResponseDTO>>> cart(@Valid @RequestBody CartRecommendationRequest request) {
        return success(recommendationService.cartRecommendations(request.productIds(), request.resolvedTopK()));
    }

    @GetMapping("/search/semantic")
    public ResponseEntity<ApiResponse<SemanticSearchResultDTO>> semanticSearch(
            @RequestParam String q,
            @RequestParam(defaultValue = "10") @Min(1) @Max(20) int topK) {
        return ResponseEntity.ok(ApiResponse.success(recommendationService.semanticSearch(q, topK), "Résultats de recherche récupérés"));
    }

    private ResponseEntity<ApiResponse<List<ProductResponseDTO>>> success(List<ProductResponseDTO> products) {
        return ResponseEntity.ok(ApiResponse.success(products, "Recommendations récupérées"));
    }

}