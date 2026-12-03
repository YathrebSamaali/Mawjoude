package com.reco.productrecommendation.modules.wishlist.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

@Schema(description = "Statistiques de wishlist pour un vendeur (aggrégées par produit)")
public record VendorWishlistStatsDTO(
        @Schema(description = "ID du produit", example = "15") Long productId,
        @Schema(description = "Nom du produit", example = "iPhone 15 Pro") String productName,
        @Schema(description = "Catégorie du produit", example = "Smartphones") String category,
        @Schema(description = "Prix du produit", example = "1299.99") BigDecimal price,
        @Schema(description = "Nombre de fois ajouté aux favoris", example = "18") long favoriteCount,
        @Schema(description = "Stock disponible", example = "25") Integer stock,
        @Schema(description = "Statut du produit", example = "Actif") String status,
        @Schema(description = "URL de l'image du produit") String imageUrl,
        @Schema(description = "SKU du produit", example = "SKU-IPHONE15-PRO") String sku
) {}
