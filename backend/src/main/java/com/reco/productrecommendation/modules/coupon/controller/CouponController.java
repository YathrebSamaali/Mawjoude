package com.reco.productrecommendation.modules.coupon.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.coupon.dto.CouponDTO;
import com.reco.productrecommendation.modules.coupon.service.CouponService;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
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
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/coupons")
@Tag(name = "Coupons", description = "Gestion des codes promotionnels")
public class CouponController {

    private final CouponService couponService;

    public CouponController(CouponService couponService) {
        this.couponService = couponService;
    }

    @GetMapping("/available")
    @Operation(summary = "Récupérer les coupons disponibles (actifs et non expirés) - Public endpoint", description = "Liste tous les coupons actifs et disponibles")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupons actifs récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de pagination invalides")
    })
    public ResponseEntity<ApiResponse<Page<CouponDTO>>> getAvailableCoupons(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Direction du tri (desc/asc)") @RequestParam(defaultValue = "desc") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<CouponDTO> couponPage = couponService.getAvailableCoupons(pageable);
        return ResponseEntity.ok(ApiResponse.success(couponPage, "Coupons disponibles récupérés"));
    }

    @GetMapping("/code/{code}")
    @Operation(summary = "Récupérer un coupon par code - Public endpoint", description = "Retourne les détails d'un coupon spécifique")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupon récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Coupon non trouvé")
    })
    public ResponseEntity<ApiResponse<CouponDTO>> getCouponByCode(
            @Parameter(description = "Code du coupon", required = true) @PathVariable String code) {
        CouponDTO coupon = couponService.getCouponByCode(code);
        return ResponseEntity.ok(ApiResponse.success(coupon, "Coupon récupéré"));
    }

    @GetMapping("/validate/{code}")
    @Operation(summary = "Valider un coupon pour un montant de commande - Public endpoint", description = "Vérifie si un coupon est valide pour un montant donné")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupon valide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Coupon invalide ou expiré")
    })
    public ResponseEntity<ApiResponse<CouponDTO>> validateCoupon(
            @Parameter(description = "Code du coupon", required = true) @PathVariable String code,
            @Parameter(description = "Montant de la commande", required = true) @RequestParam BigDecimal orderAmount) {
        CouponDTO coupon = couponService.validateCoupon(code, orderAmount);
        return ResponseEntity.ok(ApiResponse.success(coupon, "Coupon valide"));
    }

    @GetMapping("/calculate-discount/{code}")
    @Operation(summary = "Calculer la réduction pour un coupon et un montant - Public endpoint", description = "Calcule le montant de réduction pour un coupon et un montant")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Réduction calculée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Coupon invalide")
    })
    public ResponseEntity<ApiResponse<BigDecimal>> calculateDiscount(
            @Parameter(description = "Code du coupon", required = true) @PathVariable String code,
            @Parameter(description = "Montant de la commande", required = true) @RequestParam BigDecimal orderAmount) {
        BigDecimal discount = couponService.calculateDiscount(code, orderAmount);
        return ResponseEntity.ok(ApiResponse.success(discount, "Réduction calculée"));
    }

    // ========== ENDPOINTS VENDEUR (PROPRE COMPTE) ==========

    @GetMapping("/vendor/my-coupons")
    @Operation(summary = "Récupérer les coupons du vendeur connecté", description = "Liste tous les coupons du vendeur connecté")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupons du vendeur récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    public ResponseEntity<ApiResponse<Page<CouponDTO>>> getVendorCoupons(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Direction du tri (desc/asc)") @RequestParam(defaultValue = "desc") String sortDir) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<CouponDTO> coupons = couponService.getVendorCoupons(currentVendor.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(coupons, "Coupons du vendeur récupérés"));
    }

    @PostMapping("/vendor")
    @Operation(summary = "Créer un coupon pour le vendeur connecté", description = "Crée un nouveau coupon de réduction pour le vendeur")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Coupon créé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux vendeurs")
    })
    public ResponseEntity<ApiResponse<CouponDTO>> createVendorCoupon(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "Détails du coupon", required = true) @Valid @RequestBody CouponDTO couponDTO) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        couponDTO.setVendorId(currentVendor.getId());
        CouponDTO coupon = couponService.createCoupon(couponDTO);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(coupon, "Coupon créé avec succès"));
    }

    @PutMapping("/vendor/{id}")
    @Operation(summary = "Mettre à jour un coupon du vendeur", description = "Met à jour un coupon existant du vendeur")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupon mis à jour avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé ou coupon ne vous appartient pas"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Coupon non trouvé")
    })
    public ResponseEntity<ApiResponse<CouponDTO>> updateVendorCoupon(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "ID du coupon", required = true) @PathVariable Long id,
            @Parameter(description = "Détails du coupon", required = true) @Valid @RequestBody CouponDTO couponDTO) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Verify the coupon belongs to the vendor
        CouponDTO existingCoupon = couponService.getCouponById(id);
        if (existingCoupon == null || !existingCoupon.getVendorId().equals(currentVendor.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce coupon ne vous appartient pas");
        }
        
        couponDTO.setVendorId(currentVendor.getId());
        CouponDTO coupon = couponService.updateCoupon(id, couponDTO);
        return ResponseEntity.ok(ApiResponse.success(coupon, "Coupon mis à jour"));
    }

    @DeleteMapping("/vendor/{id}")
    @Operation(summary = "Supprimer un coupon du vendeur", description = "Supprime définitivement un coupon")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupon supprimé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé ou coupon ne vous appartient pas"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Coupon non trouvé")
    })
    public ResponseEntity<ApiResponse<String>> deleteVendorCoupon(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "ID du coupon", required = true) @PathVariable Long id) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Verify the coupon belongs to the vendor
        CouponDTO existingCoupon = couponService.getCouponById(id);
        if (existingCoupon == null || !existingCoupon.getVendorId().equals(currentVendor.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce coupon ne vous appartient pas");
        }
        
        couponService.deleteCoupon(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Coupon supprimé"));
    }

    @PatchMapping("/vendor/{id}/activate")
    @Operation(summary = "Activer un coupon du vendeur")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<CouponDTO>> activateVendorCoupon(
            @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "ID du coupon") @PathVariable Long id) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Verify the coupon belongs to the vendor
        CouponDTO existingCoupon = couponService.getCouponById(id);
        if (existingCoupon == null || !existingCoupon.getVendorId().equals(currentVendor.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce coupon ne vous appartient pas");
        }
        
        CouponDTO coupon = couponService.activateCoupon(id);
        return ResponseEntity.ok(ApiResponse.success(coupon, "Coupon activé"));
    }

    @PatchMapping("/vendor/{id}/deactivate")
    @Operation(summary = "Désactiver un coupon du vendeur")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<CouponDTO>> deactivateVendorCoupon(
            @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "ID du coupon") @PathVariable Long id) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Verify the coupon belongs to the vendor
        CouponDTO existingCoupon = couponService.getCouponById(id);
        if (existingCoupon == null || !existingCoupon.getVendorId().equals(currentVendor.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce coupon ne vous appartient pas");
        }
        
        CouponDTO coupon = couponService.deactivateCoupon(id);
        return ResponseEntity.ok(ApiResponse.success(coupon, "Coupon désactivé"));
    }
}
