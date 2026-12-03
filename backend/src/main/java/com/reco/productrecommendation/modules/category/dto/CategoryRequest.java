package com.reco.productrecommendation.modules.category.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

@Schema(description = "Requête de création ou de mise à jour d'une catégorie")
public record CategoryRequest(
        @Schema(description = "Nom de la catégorie", example = "Électronique", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "Le nom de la catégorie est requis")
        @Size(max = 150, message = "Le nom ne doit pas dépasser 150 caractères")
        String name,

        @Schema(description = "Slug normalisé de la catégorie", example = "electronique")
        @Pattern(regexp = "^[a-z0-9-]*$", message = "Le slug doit contenir uniquement des lettres minuscules, chiffres et tirets")
        @Size(max = 255, message = "Le slug ne doit pas dépasser 255 caractères")
        String slug,

        @Schema(description = "Description de la catégorie")
        @Size(max = 2000, message = "La description ne doit pas dépasser 2000 caractères")
        String description,

        @Schema(description = "URL de l'image de la catégorie")
        @Size(max = 2048, message = "L'URL de l'image ne doit pas dépasser 2048 caractères")
        String imageUrl,

        @Schema(description = "ID de la catégorie parente", example = "12")
        Long parentId,

        @Schema(description = "Indique si la catégorie est active", example = "true")
        Boolean active,

        @Schema(description = "Ordre d'affichage de la catégorie", example = "10")
        Integer displayOrder,

        @Schema(description = "Tags de normalisation pour l'IA et les recommandations", example = "[\"mobile\", \"high-tech\"]")
        List<String> tags
) {
}
