package com.reco.productrecommendation.modules.category.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;
import java.util.List;

@Schema(description = "Structure arborescente d'une catégorie")
public record CategoryTreeResponse(
        @Schema(description = "ID de la catégorie", example = "10")
        Long id,

        @Schema(description = "Nom de la catégorie", example = "Électronique")
        String name,

        @Schema(description = "Slug normalisé", example = "electronique")
        String slug,

        @Schema(description = "Description de la catégorie")
        String description,

        @Schema(description = "URL de l'image de la catégorie")
        String imageUrl,

        @Schema(description = "ID de la catégorie parente", example = "1")
        Long parentId,

        @Schema(description = "Statut actif de la catégorie", example = "true")
        Boolean active,

        @Schema(description = "Sous-catégories")
        List<CategoryTreeResponse> subCategories,

        @Schema(description = "Date de création")
        LocalDateTime createdAt,

        @Schema(description = "Date de dernière mise à jour")
        LocalDateTime updatedAt
) {
}
