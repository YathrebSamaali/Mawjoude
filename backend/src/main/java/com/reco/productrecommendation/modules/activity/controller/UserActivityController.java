package com.reco.productrecommendation.modules.activity.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.activity.service.UserActivityService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/user-activity")
public class UserActivityController {

    private final UserActivityService userActivityService;

    public UserActivityController(UserActivityService userActivityService) {
        this.userActivityService = userActivityService;
    }

    @GetMapping("/user/{userId}/products")
    public ResponseEntity<ApiResponse<List<Long>>> getUserProductHistory(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "50") int limit) {
        List<Long> productIds = userActivityService.getProductIdsForUser(userId);
        if (limit > 0 && productIds.size() > limit) {
            productIds = productIds.subList(0, limit);
        }
        return ResponseEntity.ok(ApiResponse.success(productIds, "Historique des produits de l'utilisateur"));
    }

    @GetMapping("/stats/popular")
    public ResponseEntity<ApiResponse<List<Object[]>>> getPopularProducts(
            @RequestParam(defaultValue = "10") int limit) {
        List<Object[]> popularProducts = userActivityService.getPopularProductIds();
        if (limit > 0 && popularProducts.size() > limit) {
            popularProducts = popularProducts.subList(0, limit);
        }
        return ResponseEntity.ok(ApiResponse.success(popularProducts, "Produits populaires"));
    }
}
