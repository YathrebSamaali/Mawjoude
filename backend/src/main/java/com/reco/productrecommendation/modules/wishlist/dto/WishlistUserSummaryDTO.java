package com.reco.productrecommendation.modules.wishlist.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Résumé des favoris d'un utilisateur")
public record WishlistUserSummaryDTO(
        @Schema(description = "ID de l'utilisateur", example = "12") Long userId,
        @Schema(description = "Nom de l'utilisateur", example = "Alice") String userName,
        @Schema(description = "Email de l'utilisateur", example = "alice@email.com") String email,
        @Schema(description = "Nombre de produits favoris", example = "5") long favoriteCount
) {}
