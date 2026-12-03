package com.reco.productrecommendation.modules.product.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.product.dto.ProductImageDTO;
import com.reco.productrecommendation.modules.product.service.ProductImageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.NotBlank;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;

import java.util.List;

/**
 * ProductImageController - Gestion des images de produits
 */
@RestController
@RequestMapping("/api/products/{productId}/images")
@Tag(name = "Product Images", description = "Gestion des images de produits")
public class ProductImageController {

    @Autowired
    private ProductImageService productImageService;

    @GetMapping
    @Operation(summary = "Récupérer toutes les images d'un produit")
    public ResponseEntity<ApiResponse<List<ProductImageDTO>>> getProductImages(
            @Parameter(description = "ID du produit") @PathVariable Long productId) {
        List<ProductImageDTO> images = productImageService.getImagesByProduct(productId);
        return ResponseEntity.ok(ApiResponse.success(images, "Images récupérées"));
    }

    @GetMapping("/{imageId}")
    @Operation(summary = "Récupérer une image par ID")
    public ResponseEntity<ApiResponse<ProductImageDTO>> getImageById(
            @Parameter(description = "ID du produit") @PathVariable Long productId,
            @Parameter(description = "ID de l'image") @PathVariable Long imageId) {
        ProductImageDTO image = productImageService.getImageById(imageId);
        return ResponseEntity.ok(ApiResponse.success(image, "Image récupérée"));
    }

    @GetMapping("/primary")
    @Operation(summary = "Récupérer l'image primaire")
    public ResponseEntity<ApiResponse<ProductImageDTO>> getPrimaryImage(
            @Parameter(description = "ID du produit") @PathVariable Long productId) {
        ProductImageDTO image = productImageService.getPrimaryImage(productId);
        return ResponseEntity.ok(ApiResponse.success(image, "Image primaire récupérée"));
    }

    @PostMapping
    @Operation(summary = "Ajouter une image à un produit")
    public ResponseEntity<ApiResponse<ProductImageDTO>> addImage(
            @Parameter(description = "ID du produit") @PathVariable Long productId,
            @Parameter(description = "URL de l'image") @RequestParam @NotBlank String imageUrl,
            @Parameter(description = "Est l'image primaire") @RequestParam(defaultValue = "false") boolean isPrimary) {
        ProductImageDTO image = productImageService.addImage(productId, imageUrl, isPrimary);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(image, "Image ajoutée avec succès"));
    }

    @PutMapping("/{imageId}")
    @Operation(summary = "Mettre à jour une image")
    public ResponseEntity<ApiResponse<ProductImageDTO>> updateImage(
            @Parameter(description = "ID du produit") @PathVariable Long productId,
            @Parameter(description = "ID de l'image") @PathVariable Long imageId,
            @Parameter(description = "URL de l'image") @RequestParam @NotBlank String imageUrl,
            @Parameter(description = "Est l'image primaire") @RequestParam(defaultValue = "false") boolean isPrimary) {
        ProductImageDTO image = productImageService.updateImage(imageId, imageUrl, isPrimary);
        return ResponseEntity.ok(ApiResponse.success(image, "Image mise à jour"));
    }

    @DeleteMapping("/{imageId}")
    @Operation(summary = "Supprimer une image")
    public ResponseEntity<ApiResponse<String>> deleteImage(
            @Parameter(description = "ID du produit") @PathVariable Long productId,
            @Parameter(description = "ID de l'image") @PathVariable Long imageId) {
        productImageService.deleteImage(imageId);
        return ResponseEntity.ok(ApiResponse.success(null, "Image supprimée"));
    }

    @DeleteMapping
    @Operation(summary = "Supprimer toutes les images d'un produit")
    public ResponseEntity<ApiResponse<String>> deleteAllImages(
            @Parameter(description = "ID du produit") @PathVariable Long productId) {
        productImageService.deleteAllImages(productId);
        return ResponseEntity.ok(ApiResponse.success(null, "Toutes les images supprimées"));
    }

    @PostMapping("/upload")
    @Operation(summary = "Uploader un fichier image pour un produit (multipart)")
    public ResponseEntity<ApiResponse<ProductImageDTO>> uploadImage(
            @Parameter(description = "ID du produit") @PathVariable Long productId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "isPrimary", defaultValue = "false") boolean isPrimary
    ) throws IOException {
        ProductImageDTO image = productImageService.addImageFile(productId, file, isPrimary);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(image, "Image uploadée et ajoutée"));
    }
}
