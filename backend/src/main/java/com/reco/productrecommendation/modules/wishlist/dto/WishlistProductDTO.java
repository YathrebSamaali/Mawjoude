package com.reco.productrecommendation.modules.wishlist.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "DTO de liste de souhaits avec détails du produit")
public record WishlistProductDTO(
    @Schema(description = "ID du favori", example = "820")
    Long id,

    @Schema(description = "ID de l'utilisateur", example = "101")
    Long userId,

    @Schema(description = "Détails du produit")
    ProductDetails product,

    @Schema(description = "Date d'ajout")
    LocalDateTime createdAt
) {
    @Schema(description = "Détails du produit")
    public record ProductDetails(
        @Schema(description = "ID du produit", example = "202")
        Long id,

        @Schema(description = "Nom du produit", example = "iPhone 15 Pro")
        String name,

        @Schema(description = "Marque", example = "Apple")
        String brand,

        @Schema(description = "Prix", example = "999.99")
        BigDecimal price,

        @Schema(description = "Prix calculé avec offre active (si applicable)", example = "899.99")
        BigDecimal calculatedPrice,

        @Schema(description = "URL de l'image miniature")
        String thumbnailUrl,

        @Schema(description = "Description courte")
        String shortDescription,

        @Schema(description = "Stock disponible", example = "50")
        Integer stock,

        @Schema(description = "Disponible", example = "true")
        Boolean isAvailable,

        @Schema(description = "Note moyenne", example = "4.5")
        Float ratingAvg,

        @Schema(description = "Nombre d'avis", example = "150")
        Integer ratingCount,

        @Schema(description = "Catégorie", example = "Smartphones")
        String category,

        @Schema(description = "Slug", example = "iphone-15-pro")
        String slug,

        @Schema(description = "SKU", example = "IPHONE15PRO-256")
        String sku,

        @Schema(description = "Badge", example = "Best Seller")
        String badge,

        @Schema(description = "Couleur du badge", example = "#FF0000")
        String badgeColor
    ) {}
}
