package com.reco.productrecommendation.modules.review.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.review.dto.ReviewDTO;
import com.reco.productrecommendation.modules.review.dto.ReviewResponseDTO;
import com.reco.productrecommendation.modules.review.dto.ReviewSearchRequestDTO;
import com.reco.productrecommendation.modules.review.service.ReviewService;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@Tag(name = "Reviews", description = "Gestion des avis produits")
@Validated
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping("/product/{productId}")
    @Operation(summary = "Récupérer les avis d'un produit")
    public ResponseEntity<ApiResponse<Page<ReviewResponseDTO>>> getProductReviews(
            @Parameter(description = "ID du produit") @PathVariable Long productId,
            @Parameter(description = "Numéro de page") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ReviewResponseDTO> reviews = reviewService.getReviewsByProduct(productId, pageable);
        return ResponseEntity.ok(ApiResponse.success(reviews, "Avis du produit récupérés"));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Récupérer les avis d'un utilisateur")
    public ResponseEntity<ApiResponse<List<ReviewResponseDTO>>> getUserReviews(
            @Parameter(description = "ID de l'utilisateur") @PathVariable Long userId) {
        List<ReviewResponseDTO> reviews = reviewService.getReviewsByUser(userId);
        return ResponseEntity.ok(ApiResponse.success(reviews, "Avis utilisateur récupérés"));
    }

    @GetMapping("/me")
    @Operation(summary = "Récupérer les avis du compte connecté")
    public ResponseEntity<ApiResponse<List<ReviewResponseDTO>>> getMyReviews(
            @AuthenticationPrincipal Object currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise pour consulter vos avis");
        }

        Long userId = null;
        if (currentUser instanceof com.reco.productrecommendation.modules.user.entity.User) {
            userId = ((com.reco.productrecommendation.modules.user.entity.User) currentUser).getId();
        } else if (currentUser instanceof com.reco.productrecommendation.modules.admin.entity.Admin) {
            userId = ((com.reco.productrecommendation.modules.admin.entity.Admin) currentUser).getId();
        } else if (currentUser instanceof com.reco.productrecommendation.modules.vendor.entity.Vendor) {
            userId = ((com.reco.productrecommendation.modules.vendor.entity.Vendor) currentUser).getId();
        }

        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Utilisateur non reconnu");
        }

        List<ReviewResponseDTO> reviews = reviewService.getReviewsByUser(userId);
        return ResponseEntity.ok(ApiResponse.success(reviews, "Vos avis récupérés"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer un avis par ID")
    public ResponseEntity<ApiResponse<ReviewResponseDTO>> getReviewById(
            @Parameter(description = "ID de l'avis") @PathVariable Long id) {
        ReviewResponseDTO review = reviewService.getReviewById(id);
        return ResponseEntity.ok(ApiResponse.success(review, "Avis récupéré"));
    }

    @GetMapping("/search")
    @Operation(summary = "Rechercher des avis avec des filtres optionnels")
    public ResponseEntity<ApiResponse<Page<ReviewResponseDTO>>> searchReviews(
            @Valid @ModelAttribute ReviewSearchRequestDTO searchRequest,
            @Parameter(description = "Numéro de page") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ReviewResponseDTO> reviews = reviewService.searchReviews(searchRequest, pageable);
        return ResponseEntity.ok(ApiResponse.success(reviews, "Avis recherchés avec succès"));
    }

    @GetMapping("/product/{productId}/rating/avg")
    @Operation(summary = "Récupérer la note moyenne d'un produit")
    public ResponseEntity<ApiResponse<Double>> getAverageRating(
            @Parameter(description = "ID du produit") @PathVariable Long productId) {
        Double avgRating = reviewService.getAverageRatingForProduct(productId);
        return ResponseEntity.ok(ApiResponse.success(avgRating, "Note moyenne"));
    }

    @GetMapping("/product/{productId}/rating/count")
    @Operation(summary = "Récupérer le nombre d'avis d'un produit")
    public ResponseEntity<ApiResponse<Long>> getReviewCount(
            @Parameter(description = "ID du produit") @PathVariable Long productId) {
        long count = reviewService.getReviewCountForProduct(productId);
        return ResponseEntity.ok(ApiResponse.success(count, "Nombre d'avis"));
    }

    @PostMapping
    @Operation(summary = "Créer un avis produit")
    public ResponseEntity<ApiResponse<ReviewDTO>> createReview(
            @AuthenticationPrincipal Object currentUser,
            @Valid @RequestBody ReviewDTO reviewRequest) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise pour publier un avis");
        }

        Long userId = null;
        if (currentUser instanceof com.reco.productrecommendation.modules.user.entity.User) {
            userId = ((com.reco.productrecommendation.modules.user.entity.User) currentUser).getId();
        } else if (currentUser instanceof com.reco.productrecommendation.modules.admin.entity.Admin) {
            userId = ((com.reco.productrecommendation.modules.admin.entity.Admin) currentUser).getId();
        } else if (currentUser instanceof com.reco.productrecommendation.modules.vendor.entity.Vendor) {
            userId = ((com.reco.productrecommendation.modules.vendor.entity.Vendor) currentUser).getId();
        }

        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Utilisateur non reconnu");
        }

        ReviewDTO review = reviewService.createReview(
                userId,
                reviewRequest.getProductId(),
                reviewRequest.getRating(),
                reviewRequest.getComment());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(review, "Avis créé avec succès"));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Mettre à jour un avis")
    public ResponseEntity<ApiResponse<ReviewDTO>> updateReview(
            @AuthenticationPrincipal Object currentUser,
            @Parameter(description = "ID de l'avis") @PathVariable Long id,
            @Valid @RequestBody ReviewDTO reviewRequest) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise pour modifier un avis");
        }

        Long userId = null;
        if (currentUser instanceof com.reco.productrecommendation.modules.user.entity.User) {
            userId = ((com.reco.productrecommendation.modules.user.entity.User) currentUser).getId();
        } else if (currentUser instanceof com.reco.productrecommendation.modules.admin.entity.Admin) {
            userId = ((com.reco.productrecommendation.modules.admin.entity.Admin) currentUser).getId();
        } else if (currentUser instanceof com.reco.productrecommendation.modules.vendor.entity.Vendor) {
            userId = ((com.reco.productrecommendation.modules.vendor.entity.Vendor) currentUser).getId();
        }

        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Utilisateur non reconnu");
        }

        ReviewDTO review = reviewService.updateReview(
                id,
                userId,
                reviewRequest.getRating(),
                reviewRequest.getComment());
        return ResponseEntity.ok(ApiResponse.success(review, "Avis mis à jour"));
    }

    @PatchMapping("/{id}/approve")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Approuver un avis (Admin only)")
    public ResponseEntity<ApiResponse<ReviewDTO>> approveReview(
            @Parameter(description = "ID de l'avis") @PathVariable Long id) {
        ReviewDTO review = reviewService.approveReview(id);
        return ResponseEntity.ok(ApiResponse.success(review, "Avis approuvé"));
    }

    @PatchMapping("/{id}/reject")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Rejeter un avis (Admin only)")
    public ResponseEntity<ApiResponse<ReviewDTO>> rejectReview(
            @Parameter(description = "ID de l'avis") @PathVariable Long id) {
        ReviewDTO review = reviewService.rejectReview(id);
        return ResponseEntity.ok(ApiResponse.success(review, "Avis rejeté"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer un avis")
    public ResponseEntity<ApiResponse<String>> deleteReview(
            @AuthenticationPrincipal Object currentUser,
            @Parameter(description = "ID de l'avis") @PathVariable Long id) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise pour supprimer un avis");
        }

        Long userId = null;
        if (currentUser instanceof com.reco.productrecommendation.modules.user.entity.User) {
            userId = ((com.reco.productrecommendation.modules.user.entity.User) currentUser).getId();
        } else if (currentUser instanceof com.reco.productrecommendation.modules.admin.entity.Admin) {
            userId = ((com.reco.productrecommendation.modules.admin.entity.Admin) currentUser).getId();
        } else if (currentUser instanceof com.reco.productrecommendation.modules.vendor.entity.Vendor) {
            userId = ((com.reco.productrecommendation.modules.vendor.entity.Vendor) currentUser).getId();
        }

        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Utilisateur non reconnu");
        }

        reviewService.deleteReview(id, userId);
        return ResponseEntity.ok(ApiResponse.success(null, "Avis supprimé"));
    }

    // ========== ENDPOINTS VENDEUR (PROPRE COMPTE) ==========

    @GetMapping("/product/vendor")
    @Operation(summary = "Récupérer les avis des produits du vendeur connecté")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<Page<ReviewResponseDTO>>> getVendorProductReviews(
            @AuthenticationPrincipal Vendor currentVendor,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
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
}