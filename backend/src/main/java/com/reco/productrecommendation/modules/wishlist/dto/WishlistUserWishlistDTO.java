package com.reco.productrecommendation.modules.wishlist.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

@Schema(description = "Produit présent dans la wishlist d'un utilisateur")
public record WishlistUserWishlistDTO(
        @Schema(description = "ID du produit", example = "15") Long productId,
        @Schema(description = "Nom du produit", example = "iPhone 15 Pro") String productName,
        @Schema(description = "URL de l'image du produit") String thumbnailUrl,
        @Schema(description = "Catégorie du produit", example = "Smartphones") String category,
        @Schema(description = "Date d'ajout au favori") LocalDateTime addedAt
) {}
