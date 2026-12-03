package com.reco.productrecommendation.modules.offer.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.offer.dto.OfferDTO;
import com.reco.productrecommendation.modules.offer.service.OfferService;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/offers")
@Tag(name = "Offers", description = "Gestion des offres promotionnelles")
public class OfferController {

    private final OfferService offerService;

    public OfferController(OfferService offerService) {
        this.offerService = offerService;
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_VENDOR') or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Créer une nouvelle offre (Vendor/Admin only)")
    public ResponseEntity<ApiResponse<OfferDTO>> createOffer(
            @AuthenticationPrincipal Vendor currentVendor,
            @RequestBody(required = false) OfferDTO offerDTO,
            @Parameter(description = "ID du produit") @RequestParam(required = false) Long productId,
            @Parameter(description = "Montant de la réduction") @RequestParam(required = false) BigDecimal discountAmount,
            @Parameter(description = "Pourcentage de réduction") @RequestParam(required = false) Float discountPercentage,
            @Parameter(description = "Date de début") @RequestParam(required = false) LocalDateTime startDate,
            @Parameter(description = "Date de fin") @RequestParam(required = false) LocalDateTime endDate,
            @Parameter(description = "Description") @RequestParam(required = false) String description) {
        if (offerDTO != null) {
            productId = offerDTO.getProductId();
            discountAmount = offerDTO.getDiscountAmount();
            discountPercentage = offerDTO.getDiscountPercentage();
            startDate = offerDTO.getStartDate();
            endDate = offerDTO.getEndDate();
            description = offerDTO.getDescription();
        }

        OfferDTO offer = offerService.createOffer(productId, discountAmount, discountPercentage, startDate, endDate, description);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(offer, "Offre créée avec succès"));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Récupérer une offre par ID")
    public ResponseEntity<ApiResponse<OfferDTO>> getOfferById(
            @Parameter(description = "ID de l'offre") @PathVariable Long id) {
        OfferDTO offer = offerService.getOfferById(id);
        return ResponseEntity.ok(ApiResponse.success(offer, "Offre récupérée"));
    }

    @GetMapping("/product/{productId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Récupérer les offres d'un produit")
    public ResponseEntity<ApiResponse<List<OfferDTO>>> getOffersByProduct(
            @Parameter(description = "ID du produit") @PathVariable Long productId) {
        List<OfferDTO> offers = offerService.getOffersByProduct(productId);
        return ResponseEntity.ok(ApiResponse.success(offers, "Offres du produit récupérées"));
    }

    @GetMapping("/product/{productId}/active")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Récupérer les offres actives d'un produit")
    public ResponseEntity<ApiResponse<List<OfferDTO>>> getActiveOffersForProduct(
            @Parameter(description = "ID du produit") @PathVariable Long productId) {
        List<OfferDTO> offers = offerService.getActiveOffersForProduct(productId);
        return ResponseEntity.ok(ApiResponse.success(offers, "Offres actives du produit récupérées"));
    }

    @GetMapping("/active")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Récupérer toutes les offres actives")
    public ResponseEntity<ApiResponse<List<OfferDTO>>> getActiveOffers() {
        List<OfferDTO> offers = offerService.getActiveOffers();
        return ResponseEntity.ok(ApiResponse.success(offers, "Offres actives récupérées"));
    }

    @GetMapping("/count/active")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Récupérer le nombre d'offres actives (Admin only)")
    public ResponseEntity<ApiResponse<Long>> getActiveOfferCount() {
        long count = offerService.getActiveOfferCount();
        return ResponseEntity.ok(ApiResponse.success(count, "Nombre d'offres actives"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_VENDOR') or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Mettre à jour une offre (Vendor/Admin only)")
    public ResponseEntity<ApiResponse<OfferDTO>> updateOffer(
            @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "ID de l'offre") @PathVariable Long id,
            @Valid @RequestBody OfferDTO offerDTO) {
        OfferDTO offer = offerService.updateOffer(id, offerDTO);
        return ResponseEntity.ok(ApiResponse.success(offer, "Offre mise à jour"));
    }

    @PatchMapping("/{id}/activate")
    @PreAuthorize("hasAuthority('ROLE_VENDOR') or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Activer une offre (Vendor/Admin only)")
    public ResponseEntity<ApiResponse<OfferDTO>> activateOffer(
            @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "ID de l'offre") @PathVariable Long id) {
        OfferDTO offer = offerService.activateOffer(id);
        return ResponseEntity.ok(ApiResponse.success(offer, "Offre activée"));
    }

    @PatchMapping("/{id}/deactivate")
    @PreAuthorize("hasAuthority('ROLE_VENDOR') or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Désactiver une offre (Vendor/Admin only)")
    public ResponseEntity<ApiResponse<OfferDTO>> deactivateOffer(
            @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "ID de l'offre") @PathVariable Long id) {
        OfferDTO offer = offerService.deactivateOffer(id);
        return ResponseEntity.ok(ApiResponse.success(offer, "Offre désactivée"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_VENDOR') or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Supprimer une offre (Vendor/Admin only)")
    public ResponseEntity<ApiResponse<String>> deleteOffer(
            @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "ID de l'offre") @PathVariable Long id) {
        offerService.deleteOffer(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Offre supprimée"));
    }
}