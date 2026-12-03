package com.reco.productrecommendation.modules.product.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.product.dto.ProductSpecificationDTO;
import com.reco.productrecommendation.modules.product.service.ProductSpecificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.NotBlank;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * ProductSpecificationController - Gestion des spécifications de produits
 */
@RestController
@RequestMapping("/api/products/{productId}/specifications")
@Tag(name = "Product Specifications", description = "Gestion des spécifications de produits")
public class ProductSpecificationController {

    @Autowired
    private ProductSpecificationService productSpecificationService;

    @GetMapping
    @Operation(summary = "Récupérer toutes les spécifications d'un produit")
    public ResponseEntity<ApiResponse<List<ProductSpecificationDTO>>> getProductSpecifications(
            @Parameter(description = "ID du produit") @PathVariable Long productId) {
        List<ProductSpecificationDTO> specs = productSpecificationService.getSpecificationsByProduct(productId);
        return ResponseEntity.ok(ApiResponse.success(specs, "Spécifications récupérées"));
    }

    @GetMapping("/{specId}")
    @Operation(summary = "Récupérer une spécification par ID")
    public ResponseEntity<ApiResponse<ProductSpecificationDTO>> getSpecificationById(
            @Parameter(description = "ID du produit") @PathVariable Long productId,
            @Parameter(description = "ID de la spécification") @PathVariable Long specId) {
        ProductSpecificationDTO spec = productSpecificationService.getSpecificationById(specId);
        return ResponseEntity.ok(ApiResponse.success(spec, "Spécification récupérée"));
    }

    @PostMapping
    @Operation(summary = "Ajouter une spécification à un produit")
    public ResponseEntity<ApiResponse<ProductSpecificationDTO>> addSpecification(
            @Parameter(description = "ID du produit") @PathVariable Long productId,
            @Parameter(description = "Nom de la spécification") @RequestParam @NotBlank String name,
            @Parameter(description = "Valeur de la spécification") @RequestParam @NotBlank String value) {
        ProductSpecificationDTO spec = productSpecificationService.addSpecification(productId, name, value);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(spec, "Spécification ajoutée avec succès"));
    }

    @PutMapping("/{specId}")
    @Operation(summary = "Mettre à jour une spécification")
    public ResponseEntity<ApiResponse<ProductSpecificationDTO>> updateSpecification(
            @Parameter(description = "ID du produit") @PathVariable Long productId,
            @Parameter(description = "ID de la spécification") @PathVariable Long specId,
            @Parameter(description = "Nom de la spécification") @RequestParam @NotBlank String name,
            @Parameter(description = "Valeur de la spécification") @RequestParam @NotBlank String value) {
        ProductSpecificationDTO spec = productSpecificationService.updateSpecification(specId, name, value);
        return ResponseEntity.ok(ApiResponse.success(spec, "Spécification mise à jour"));
    }

    @DeleteMapping("/{specId}")
    @Operation(summary = "Supprimer une spécification")
    public ResponseEntity<ApiResponse<String>> deleteSpecification(
            @Parameter(description = "ID du produit") @PathVariable Long productId,
            @Parameter(description = "ID de la spécification") @PathVariable Long specId) {
        productSpecificationService.deleteSpecification(specId);
        return ResponseEntity.ok(ApiResponse.success(null, "Spécification supprimée"));
    }

    @DeleteMapping
    @Operation(summary = "Supprimer toutes les spécifications d'un produit")
    public ResponseEntity<ApiResponse<String>> deleteAllSpecifications(
            @Parameter(description = "ID du produit") @PathVariable Long productId) {
        productSpecificationService.deleteAllSpecifications(productId);
        return ResponseEntity.ok(ApiResponse.success(null, "Toutes les spécifications supprimées"));
    }
}
