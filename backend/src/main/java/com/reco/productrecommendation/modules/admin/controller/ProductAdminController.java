package com.reco.productrecommendation.modules.admin.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.product.dto.ProductDetailDTO;
import com.reco.productrecommendation.modules.product.dto.ProductRequestDTO;
import com.reco.productrecommendation.modules.product.dto.ProductResponseDTO;
import com.reco.productrecommendation.modules.admin.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/products")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
@Tag(name = "Product Admin Management", description = "Gestion des produits par l'administrateur")
public class ProductAdminController {

    private final AdminService adminService;

    public ProductAdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping
    @Operation(summary = "Récupérer tous les produits (Admin)", description = "Liste tous les produits sans filtre (Admin only)")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Tous les produits récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<org.springframework.data.domain.Page<ProductResponseDTO>>> getAllProducts(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size);
        org.springframework.data.domain.Page<ProductResponseDTO> products = adminService.getAllProducts(pageable);
        return ResponseEntity.ok(ApiResponse.success(products, "Produits récupérés"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer un produit par ID (Admin)", description = "Retourne les détails complets d'un produit (Admin only)")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Produit récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Produit non trouvé")
    })
    public ResponseEntity<ApiResponse<ProductDetailDTO>> getProductById(
            @Parameter(description = "ID du produit", required = true) @PathVariable Long id) {
        ProductDetailDTO product = adminService.getProductById(id);
        return ResponseEntity.ok(ApiResponse.success(product, "Produit récupéré"));
    }

    @PostMapping
    @Operation(summary = "Créer un nouveau produit (Admin)", description = "Crée un nouveau produit (Admin only)")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Produit créé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<ProductResponseDTO>> createProduct(
            @Parameter(description = "Détails du produit", required = true) @Valid @RequestBody ProductRequestDTO productRequestDTO) {
        ProductResponseDTO product = adminService.createProduct(productRequestDTO);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(product, "Produit créé"));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Mettre à jour un produit (Admin)", description = "Met à jour un produit existant (Admin only)")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Produit mis à jour avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Produit non trouvé")
    })
    public ResponseEntity<ApiResponse<ProductResponseDTO>> updateProduct(
            @Parameter(description = "ID du produit", required = true) @PathVariable Long id,
            @Parameter(description = "Détails du produit mis à jour", required = true) @Valid @RequestBody ProductRequestDTO productRequestDTO) {
        ProductResponseDTO product = adminService.updateProduct(id, productRequestDTO);
        return ResponseEntity.ok(ApiResponse.success(product, "Produit mis à jour"));
    }

    @PatchMapping("/{id}/stock/decrease")
    @Operation(summary = "Diminuer le stock d'un produit (Admin)", description = "Diminue le stock d'un produit existant (Admin only)")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Stock diminué avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Produit non trouvé")
    })
    public ResponseEntity<ApiResponse<String>> decreaseProductStock(
            @Parameter(description = "ID du produit", required = true) @PathVariable Long id,
            @Parameter(description = "Quantité à diminuer", required = true) @RequestParam int quantity) {
        adminService.decreaseProductStock(id, quantity);
        return ResponseEntity.ok(ApiResponse.success(null, "Stock diminué"));
    }

    @PatchMapping("/{id}/stock/increase")
    @Operation(summary = "Augmenter le stock d'un produit (Admin)", description = "Augmente le stock d'un produit existant (Admin only)")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Stock augmenté avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Produit non trouvé")
    })
    public ResponseEntity<ApiResponse<String>> increaseProductStock(
            @Parameter(description = "ID du produit", required = true) @PathVariable Long id,
            @Parameter(description = "Quantité à augmenter", required = true) @RequestParam int quantity) {
        adminService.increaseProductStock(id, quantity);
        return ResponseEntity.ok(ApiResponse.success(null, "Stock augmenté"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer un produit (Admin)", description = "Supprime définitivement un produit (Admin only)")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Produit supprimé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Produit non trouvé")
    })
    public ResponseEntity<ApiResponse<Void>> deleteProduct(
            @Parameter(description = "ID du produit", required = true) @PathVariable Long id) {
        adminService.deleteProduct(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Produit supprimé"));
    }
}
