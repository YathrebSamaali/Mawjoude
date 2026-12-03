package com.reco.productrecommendation.modules.admin.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.recommendation.client.FastApiClient;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/ai/embeddings")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminAiEmbeddingController {

    private final FastApiClient fastApiClient;

    public AdminAiEmbeddingController(FastApiClient fastApiClient) {
        this.fastApiClient = fastApiClient;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getEmbeddingOverview(
            @RequestParam(defaultValue = "50") int limit) {
        Map<String, Object> overview = new LinkedHashMap<>(fastApiClient.embeddingStats());
        Map<String, Object> listing = fastApiClient.listEmbeddings(Math.max(1, Math.min(limit, 100)));
        overview.put("items", listing.getOrDefault("items", List.of()));
        return ResponseEntity.ok(ApiResponse.success(overview, "Embeddings IA"));
    }

}