package com.reco.productrecommendation.modules.review.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.admin.controller.ReviewAdminController;
import com.reco.productrecommendation.modules.review.dto.ReviewResponseDTO;
import com.reco.productrecommendation.modules.review.service.ReviewService;
import com.reco.productrecommendation.modules.user.entity.User;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReviewControllerTest {

    @Mock
    private ReviewService reviewService;

    @InjectMocks
    private ReviewController reviewController;

    @InjectMocks
    private ReviewAdminController reviewAdminController;

    @Test
    void shouldReturnCurrentUserReviewsFromMeEndpoint() {
        User currentUser = new User();
        currentUser.setId(42L);
        currentUser.setName("Alice");
        currentUser.setEmail("alice@example.com");

        ReviewResponseDTO review = new ReviewResponseDTO(
                7L,
                10L,
                "Produit test",
                5,
                "Excellent produit",
                "alice@example.com",
                "Alice",
                true,
                false,
                null,
                LocalDateTime.of(2024, 1, 1, 10, 0),
                LocalDateTime.of(2024, 1, 1, 10, 0)
        );

        when(reviewService.getReviewsByUser(42L)).thenReturn(List.of(review));

        ResponseEntity<ApiResponse<List<ReviewResponseDTO>>> response = reviewController.getMyReviews(currentUser);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().getData().size());
        assertEquals(7L, response.getBody().getData().get(0).id());
    }

    @Test
    void shouldReturnAllReviewsFromAdminEndpoint() {
        ReviewResponseDTO review = new ReviewResponseDTO(
                7L,
                10L,
                "Produit test",
                5,
                "Excellent produit",
                "alice@example.com",
                "Alice",
                true,
                false,
                null,
                LocalDateTime.of(2024, 1, 1, 10, 0),
                LocalDateTime.of(2024, 1, 1, 10, 0)
        );

        when(reviewService.getAllReviews(any(Pageable.class))).thenReturn(new PageImpl<>(List.of(review)));

        ResponseEntity<ApiResponse<Page<ReviewResponseDTO>>> response = reviewAdminController.getAllReviews(0, 10);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().getData().getTotalElements());
    }
}
