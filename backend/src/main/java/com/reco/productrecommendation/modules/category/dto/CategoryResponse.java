package com.reco.productrecommendation.modules.category.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

@Schema(description = "Réponse enrichie d'une catégorie")
public record CategoryResponse(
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

        @Schema(description = "Nom de la catégorie parente", example = "Informatique")
        String parentName,

        @Schema(description = "Indique si la catégorie est active", example = "true")
        Boolean active,

        @Schema(description = "Ordre d'affichage de la catégorie", example = "10")
        Integer displayOrder,

        @Schema(description = "Nombre de produits appartenant à la catégorie", example = "42")
        Long productCount,

        @Schema(description = "Date de création")
        LocalDateTime createdAt,

        @Schema(description = "Date de dernière mise à jour")
        LocalDateTime updatedAt
) {
}
