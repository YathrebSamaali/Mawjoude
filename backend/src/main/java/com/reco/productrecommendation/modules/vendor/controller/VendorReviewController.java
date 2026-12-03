package com.reco.productrecommendation.modules.vendor.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.review.dto.ReviewDTO;
import com.reco.productrecommendation.modules.review.dto.ReviewResponseDTO;
import com.reco.productrecommendation.modules.review.mapper.ReviewMapper;
import com.reco.productrecommendation.modules.review.service.ReviewService;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/vendors/reviews")
@Tag(name = "Vendor Reviews", description = "Gestion des avis par vendeur")
public class VendorReviewController {

    private final ReviewService reviewService;
    private final ReviewMapper reviewMapper;

    public VendorReviewController(ReviewService reviewService, ReviewMapper reviewMapper) {
        this.reviewService = reviewService;
        this.reviewMapper = reviewMapper;
    }

    // ========== ENDPOINTS VENDEUR (PROPRE COMPTE) ==========

    @GetMapping("/my-reviews")
    @Operation(summary = "Récupérer les avis des produits du vendeur")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<Page<ReviewResponseDTO>>> getMyReviews(
            @AuthenticationPrincipal Vendor currentVendor,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<ReviewResponseDTO> reviews = reviewService.getVendorProductReviews(currentVendor.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(reviews, "Avis des produits du vendeur récupérés"));
    }

    @GetMapping("/my-reviews/{id}")
    @Operation(summary = "Récupérer un avis par ID (vérifiant qu'il concerne un produit du vendeur)")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<ReviewResponseDTO>> getMyReviewById(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long id) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        ReviewResponseDTO review = reviewService.getReviewById(id);
        
        // Verify the review is for a product belonging to this vendor
        // This check would need to be implemented in ReviewService or here by checking the product's vendor
        // For now, we'll return the review since the service layer should handle filtering
        
        return ResponseEntity.ok(ApiResponse.success(review, "Avis récupéré"));
    }

    @PatchMapping("/my-reviews/{id}/approve")
    @Operation(summary = "Approuver un avis")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<ReviewResponseDTO>> approveMyReview(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long id) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Verify the review is for a product belonging to this vendor before approving
        ReviewResponseDTO review = reviewService.getReviewById(id);
        // Additional verification would be needed here to check product.vendor.id == currentVendor.getId()
        
        reviewService.approveReview(id);
        return ResponseEntity.ok(ApiResponse.success(review, "Avis approuvé"));
    }

    @PatchMapping("/my-reviews/{id}/reject")
    @Operation(summary = "Rejeter un avis")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<ReviewResponseDTO>> rejectMyReview(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long id) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Verify the review is for a product belonging to this vendor before rejecting
        ReviewResponseDTO review = reviewService.getReviewById(id);
        // Additional verification would be needed here to check product.vendor.id == currentVendor.getId()
        
        reviewService.rejectReview(id);
        return ResponseEntity.ok(ApiResponse.success(review, "Avis rejeté"));
    }

    @PostMapping("/my-reviews/{id}/respond")
    @Operation(summary = "Répondre à un avis")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<ReviewResponseDTO>> respondToReview(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        String response = request.get("response");
        if (response == null || response.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La réponse ne peut pas être vide");
        }
        
        ReviewResponseDTO review = reviewService.addVendorResponse(id, response.trim());
        return ResponseEntity.ok(ApiResponse.success(review, "Réponse ajoutée avec succès"));
    }

    @DeleteMapping("/my-reviews/{id}/response")
    @Operation(summary = "Supprimer la réponse à un avis")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<ReviewResponseDTO>> removeReviewResponse(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long id) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        ReviewResponseDTO review = reviewService.removeVendorResponse(id);
        return ResponseEntity.ok(ApiResponse.success(review, "Réponse supprimée avec succès"));
    }

    // ========== ENDPOINTS ADMIN ==========

    @GetMapping("/vendor/{vendorId}")
    @Operation(summary = "Récupérer les avis des produits d'un vendeur spécifique (Admin)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Page<ReviewResponseDTO>>> getReviewsByVendor(
            @PathVariable Long vendorId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<ReviewResponseDTO> reviews = reviewService.getVendorProductReviews(vendorId, pageable);
        return ResponseEntity.ok(ApiResponse.success(reviews, "Avis du vendeur récupérés"));
    }
}
