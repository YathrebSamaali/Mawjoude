package com.reco.productrecommendation.modules.wishlist.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Répartition de la wishlist par catégorie")
public record WishlistCategoryStatsDTO(
        @Schema(description = "Nom de la catégorie", example = "Smartphones") String category,
        @Schema(description = "Nombre d'éléments favoris dans cette catégorie", example = "18") long favoriteCount,
        @Schema(description = "Part de cette catégorie dans la wishlist globale", example = "42.5") double percentage
) {}
