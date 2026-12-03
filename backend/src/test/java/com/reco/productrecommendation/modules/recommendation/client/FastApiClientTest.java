package com.reco.productrecommendation.modules.recommendation.client;

import com.reco.productrecommendation.modules.recommendation.dto.RecommendationResponse;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class FastApiClientTest {

    @Test
    void shouldSendAiServiceApiKeyHeaderWithExpectedName() {
        RestTemplate restTemplate = mock(RestTemplate.class);
        FastApiClient client = new FastApiClient(restTemplate, "http://localhost:8001", "secret-123");

        ResponseEntity<RecommendationResponse> response = ResponseEntity.ok(new RecommendationResponse(List.of()));
        when(restTemplate.exchange(eq("http://localhost:8001/api/recommendations/user/42?top_k=10"), eq(HttpMethod.GET), any(HttpEntity.class), any(ParameterizedTypeReference.class)))
                .thenReturn(response);

        client.userRecommendations(42L, 10);

        ArgumentCaptor<HttpEntity> entityCaptor = ArgumentCaptor.forClass(HttpEntity.class);
        org.mockito.Mockito.verify(restTemplate).exchange(
                eq("http://localhost:8001/api/recommendations/user/42?top_k=10"),
                eq(HttpMethod.GET),
                entityCaptor.capture(),
                any(ParameterizedTypeReference.class)
        );

        HttpHeaders headers = ((HttpEntity<?>) entityCaptor.getValue()).getHeaders();
        assertThat(headers.getFirst("X-AI-Service-Key")).isEqualTo("secret-123");
        assertThat(headers.getFirst("X-API-Key")).isNull();
    }
}
