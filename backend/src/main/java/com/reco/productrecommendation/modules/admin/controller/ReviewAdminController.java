package com.reco.productrecommendation.modules.admin.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.review.dto.ReviewDTO;
import com.reco.productrecommendation.modules.review.dto.ReviewResponseDTO;
import com.reco.productrecommendation.modules.review.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/reviews")
@Tag(name = "Admin Reviews", description = "Consultation et modération des avis par l'admin")
@Validated
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class ReviewAdminController {

    private final ReviewService reviewService;

    public ReviewAdminController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping
    @Operation(summary = "Consulter les avis clients en tant qu'admin")
    public ResponseEntity<ApiResponse<Page<ReviewResponseDTO>>> getAllReviews(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<ReviewResponseDTO> reviews = reviewService.getAllReviews(pageable);
        return ResponseEntity.ok(ApiResponse.success(reviews, "Avis clients récupérés"));
    }

    @PatchMapping("/{id}/approve")
    @Operation(summary = "Approuver un avis client depuis l'espace admin")
    public ResponseEntity<ApiResponse<ReviewDTO>> approveReview(@PathVariable Long id) {
        ReviewDTO review = reviewService.approveReview(id);
        return ResponseEntity.ok(ApiResponse.success(review, "Avis approuvé"));
    }

    @PatchMapping("/{id}/reject")
    @Operation(summary = "Rejeter un avis client depuis l'espace admin")
    public ResponseEntity<ApiResponse<ReviewDTO>> rejectReview(@PathVariable Long id) {
        ReviewDTO review = reviewService.rejectReview(id);
        return ResponseEntity.ok(ApiResponse.success(review, "Avis rejeté"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer un avis client depuis l'espace admin")
    public ResponseEntity<ApiResponse<String>> deleteReview(@PathVariable Long id) {
        reviewService.deleteReviewByAdmin(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Avis supprimé"));
    }
}
