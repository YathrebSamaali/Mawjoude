package com.reco.productrecommendation.modules.wishlist.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(description = "Statistiques globales de la wishlist")
public record WishlistStatsDTO(
        @Schema(description = "Nombre total de favoris", example = "128") long totalWishlists,
        @Schema(description = "Nombre d'utilisateurs ayant au moins un favori", example = "54") long totalUsersWithWishlists,
        @Schema(description = "Nombre de produits favoris", example = "96") long totalProductsWishlisted,
        @Schema(description = "Répartition par catégorie") List<WishlistCategoryStatsDTO> topCategories
) {}
