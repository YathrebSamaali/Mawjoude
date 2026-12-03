package com.reco.productrecommendation.modules.review.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

@Schema(description = "Critères de recherche pour les avis produits")
public record ReviewSearchRequestDTO(
        @Schema(description = "Filtrer par l'ID du produit", example = "101")
        Long productId,

        @Schema(description = "Filtrer par l'ID de l'utilisateur", example = "42")
        Long userId,

        @Schema(description = "Filtrer par une note exacte (1 à 5)", example = "5")
        @Min(value = 1, message = "La note doit être comprise entre 1 et 5")
        @Max(value = 5, message = "La note doit être comprise entre 1 et 5")
        Integer rating,

        @Schema(description = "Recherche textuelle dans le commentaire ou le nom du produit", example = "excellent")
        String keyword
) {
}
