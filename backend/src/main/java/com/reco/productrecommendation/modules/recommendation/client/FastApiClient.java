package com.reco.productrecommendation.modules.recommendation.client;

import com.reco.productrecommendation.modules.recommendation.dto.RecommendationResponse;
import com.reco.productrecommendation.modules.recommendation.dto.SemanticSearchResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;
import java.util.Map;

@Component
public class FastApiClient {
    private static final Logger LOGGER = LoggerFactory.getLogger(FastApiClient.class);
    private static final ParameterizedTypeReference<RecommendationResponse> RECOMMENDATION_TYPE =
            new ParameterizedTypeReference<>() {};

    private final RestTemplate restTemplate;
    private final String baseUrl;
    private final String apiKey;

    public FastApiClient(
            RestTemplate restTemplate,
            @Value("${ai.service.url:http://localhost:8000}") String baseUrl,
            @Value("${ai.service.api-key:}") String apiKey) {
        this.restTemplate = restTemplate;
        this.baseUrl = baseUrl.replaceAll("/+$", "");
        this.apiKey = apiKey;
    }

    public RecommendationResponse userRecommendations(Long userId, int topK) {
        return getRecommendation("/api/recommendations/user/" + userId, topK);
    }

    public RecommendationResponse productRecommendations(Long productId, int topK) {
        return getRecommendation("/api/recommendations/product/" + productId, topK);
    }

    public RecommendationResponse popularRecommendations(int topK) {
        return getRecommendation("/api/recommendations/popular", topK);
    }

    public RecommendationResponse trendingRecommendations(int topK) {
        return getRecommendation("/api/recommendations/trending", topK);
    }

    public RecommendationResponse cartRecommendations(List<Long> productIds, int topK) {
        return exchange(
                "/api/recommendations/cart",
                HttpMethod.POST,
                new CartPayload(productIds, topK),
                RECOMMENDATION_TYPE
        );
    }

    public SemanticSearchResponse semanticSearch(String query, int topK) {
        String uri = UriComponentsBuilder.fromUriString(baseUrl + "/api/search/semantic")
                .queryParam("q", query)
                .queryParam("top_k", topK)
                .toUriString();
        return exchange(uri, HttpMethod.GET, null, new ParameterizedTypeReference<>() {});
    }

    public Map<String, Object> embeddingStats() {
        return exchange("/api/embeddings/stats", HttpMethod.GET, null,
                new ParameterizedTypeReference<>() {});
    }

    public Map<String, Object> listEmbeddings(int limit) {
        String uri = UriComponentsBuilder.fromUriString(baseUrl + "/api/embeddings/list")
                .queryParam("limit", limit)
                .toUriString();
        return exchange(uri, HttpMethod.GET, null, new ParameterizedTypeReference<>() {});
    }

    private RecommendationResponse getRecommendation(String path, int topK) {
        String uri = UriComponentsBuilder.fromUriString(baseUrl + path)
                .queryParam("top_k", topK)
                .toUriString();
        return exchange(uri, HttpMethod.GET, null, RECOMMENDATION_TYPE);
    }

    private <T> T exchange(String pathOrUrl, HttpMethod method, Object body,
                           ParameterizedTypeReference<T> responseType) {
        String uri = pathOrUrl.startsWith("http") ? pathOrUrl : baseUrl + pathOrUrl;
        HttpHeaders headers = new HttpHeaders();
        headers.setAccept(List.of(MediaType.APPLICATION_JSON));
        if (!apiKey.isBlank()) {
            headers.set("X-AI-Service-Key", apiKey);
        }
        try {
            return restTemplate.exchange(uri, method, new HttpEntity<>(body, headers), responseType).getBody();
        } catch (RestClientException exception) {
            LOGGER.warn("FastAPI request failed: method={} uri={} message={}", method, uri, exception.getMessage());
            throw exception;
        }
    }

    private record CartPayload(
            @com.fasterxml.jackson.annotation.JsonProperty("cart_product_ids") List<Long> cartProductIds,
            @com.fasterxml.jackson.annotation.JsonProperty("top_k") int topK
    ) {}
}