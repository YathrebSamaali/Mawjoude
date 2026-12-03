package com.reco.productrecommendation.modules.wishlist.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Produit le plus ajouté en wishlist")
public record WishlistProductStatsDTO(
        @Schema(description = "ID du produit", example = "15") Long productId,
        @Schema(description = "Nom du produit", example = "iPhone 15 Pro") String productName,
        @Schema(description = "Catégorie du produit", example = "Smartphones") String category,
        @Schema(description = "Nombre d'utilisateurs qui ont ce produit en favori", example = "18") long userCount,
        @Schema(description = "URL de l'image du produit") String thumbnailUrl,
        @Schema(description = "Popularité relative du produit dans la wishlist", example = "32.0") double popularityPercentage,
        @Schema(description = "Évolution sur la période", example = "0.0") double evolution
) {}
