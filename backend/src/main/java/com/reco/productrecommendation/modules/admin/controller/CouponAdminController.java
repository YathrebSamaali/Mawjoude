package com.reco.productrecommendation.modules.admin.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.coupon.dto.CouponDTO;
import com.reco.productrecommendation.modules.coupon.service.CouponService;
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
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/admin/coupons")
@Tag(name = "Coupon Admin Management", description = "Gestion des coupons par l'administrateur")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class CouponAdminController {

    private final CouponService couponService;

    public CouponAdminController(CouponService couponService) {
        this.couponService = couponService;
    }

    @PostMapping
    @Operation(summary = "Créer un nouveau coupon", description = "Crée un nouveau coupon de réduction")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Coupon créé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<CouponDTO>> createCoupon(
            @Parameter(description = "Détails du coupon", required = true) @Valid @RequestBody CouponDTO couponDTO) {
        CouponDTO coupon = couponService.createCoupon(couponDTO);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(coupon, "Coupon créé avec succès"));
    }

    @GetMapping
    @Operation(summary = "Récupérer tous les coupons", description = "Liste tous les coupons avec pagination")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupons récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de pagination invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Page<CouponDTO>>> getAllCoupons(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Direction du tri (desc/asc)") @RequestParam(defaultValue = "desc") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<CouponDTO> couponPage = couponService.getAllCoupons(pageable);
        return ResponseEntity.ok(ApiResponse.success(couponPage, "Coupons récupérés"));
    }

    @GetMapping("/active")
    @Operation(summary = "Récupérer les coupons actifs", description = "Liste uniquement les coupons actifs")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupons actifs récupérés"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Page<CouponDTO>>> getActiveCoupons(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Direction du tri (desc/asc)") @RequestParam(defaultValue = "desc") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<CouponDTO> couponPage = couponService.getActiveCoupons(pageable);
        return ResponseEntity.ok(ApiResponse.success(couponPage, "Coupons actifs récupérés"));
    }

    @GetMapping("/available")
    @Operation(summary = "Récupérer les coupons disponibles", description = "Liste les coupons actifs et non expirés")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupons disponibles récupérés"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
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

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer un coupon par ID", description = "Retourne les détails d'un coupon spécifique")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupon récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Coupon non trouvé")
    })
    public ResponseEntity<ApiResponse<CouponDTO>> getCouponById(
            @Parameter(description = "ID du coupon", required = true) @PathVariable Long id) {
        CouponDTO coupon = couponService.getCouponById(id);
        return ResponseEntity.ok(ApiResponse.success(coupon, "Coupon récupéré"));
    }

    @GetMapping("/code/{code}")
    @Operation(summary = "Récupérer un coupon par code", description = "Retourne les détails d'un coupon par son code")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupon récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Coupon non trouvé")
    })
    public ResponseEntity<ApiResponse<CouponDTO>> getCouponByCode(
            @Parameter(description = "Code du coupon", required = true) @PathVariable String code) {
        CouponDTO coupon = couponService.getCouponByCode(code);
        return ResponseEntity.ok(ApiResponse.success(coupon, "Coupon récupéré"));
    }

    @GetMapping("/validate/{code}")
    @Operation(summary = "Valider un coupon pour un montant", description = "Vérifie si un coupon est valide pour un montant donné")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupon valide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Coupon invalide ou expiré"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<CouponDTO>> validateCoupon(
            @Parameter(description = "Code du coupon", required = true) @PathVariable String code,
            @Parameter(description = "Montant de la commande", required = true) @RequestParam BigDecimal orderAmount) {
        CouponDTO coupon = couponService.validateCoupon(code, orderAmount);
        return ResponseEntity.ok(ApiResponse.success(coupon, "Coupon valide"));
    }

    @GetMapping("/calculate-discount/{code}")
    @Operation(summary = "Calculer la réduction", description = "Calcule le montant de réduction pour un coupon et un montant")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Réduction calculée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Coupon invalide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<BigDecimal>> calculateDiscount(
            @Parameter(description = "Code du coupon", required = true) @PathVariable String code,
            @Parameter(description = "Montant de la commande", required = true) @RequestParam BigDecimal orderAmount) {
        BigDecimal discount = couponService.calculateDiscount(code, orderAmount);
        return ResponseEntity.ok(ApiResponse.success(discount, "Réduction calculée"));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Mettre à jour un coupon", description = "Met à jour les détails d'un coupon existant")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupon mis à jour avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Coupon non trouvé")
    })
    public ResponseEntity<ApiResponse<CouponDTO>> updateCoupon(
            @Parameter(description = "ID du coupon", required = true) @PathVariable Long id,
            @Parameter(description = "Détails du coupon mis à jour", required = true) @Valid @RequestBody CouponDTO couponDTO) {
        CouponDTO coupon = couponService.updateCoupon(id, couponDTO);
        return ResponseEntity.ok(ApiResponse.success(coupon, "Coupon mis à jour"));
    }

    @PatchMapping("/{id}/activate")
    @Operation(summary = "Activer un coupon", description = "Active un coupon désactivé")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupon activé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Coupon non trouvé")
    })
    public ResponseEntity<ApiResponse<CouponDTO>> activateCoupon(
            @Parameter(description = "ID du coupon", required = true) @PathVariable Long id) {
        CouponDTO coupon = couponService.activateCoupon(id);
        return ResponseEntity.ok(ApiResponse.success(coupon, "Coupon activé"));
    }

    @PatchMapping("/{id}/deactivate")
    @Operation(summary = "Désactiver un coupon", description = "Désactive un coupon actif")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupon désactivé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Coupon non trouvé")
    })
    public ResponseEntity<ApiResponse<CouponDTO>> deactivateCoupon(
            @Parameter(description = "ID du coupon", required = true) @PathVariable Long id) {
        CouponDTO coupon = couponService.deactivateCoupon(id);
        return ResponseEntity.ok(ApiResponse.success(coupon, "Coupon désactivé"));
    }

    @PatchMapping("/use/{code}")
    @Operation(summary = "Utiliser un coupon", description = "Incrémente le compteur d'utilisation d'un coupon")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupon utilisé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Coupon invalide ou limite atteinte"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<CouponDTO>> useCoupon(
            @Parameter(description = "Code du coupon", required = true) @PathVariable String code) {
        CouponDTO coupon = couponService.useCoupon(code);
        return ResponseEntity.ok(ApiResponse.success(coupon, "Coupon utilisé"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer un coupon", description = "Supprime définitivement un coupon")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Coupon supprimé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Coupon non trouvé")
    })
    public ResponseEntity<ApiResponse<String>> deleteCoupon(
            @Parameter(description = "ID du coupon", required = true) @PathVariable Long id) {
        couponService.deleteCoupon(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Coupon supprimé"));
    }

    @GetMapping("/count/active")
    @Operation(summary = "Récupérer le nombre de coupons actifs", description = "Compte le nombre total de coupons actifs")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Nombre de coupons actifs récupéré"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Long>> getActiveCouponCount() {
        long count = couponService.getActiveCouponCount();
        return ResponseEntity.ok(ApiResponse.success(count, "Nombre de coupons actifs"));
    }
}
