package com.reco.productrecommendation.modules.product.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;
import java.util.List;

@Schema(description = "DTO de requête pour la création ou la mise à jour d'un produit")
@JsonIgnoreProperties(ignoreUnknown = true)
public record ProductRequestDTO(
        @Schema(description = "Nom du produit", example = "Smartphone XYZ")
        @NotBlank(message = "Le nom du produit est obligatoire")
        String name,

        @Schema(description = "Marque", example = "Samsung")
        String brand,

        @Schema(description = "Prix", example = "599.99")
        @NotNull(message = "Le prix est obligatoire")
        @Positive(message = "Le prix doit être positif")
        BigDecimal price,

        @Schema(description = "Description", example = "Smartphone haut de gamme avec 5G")
        String description,

        @Schema(description = "Description courte", example = "Le meilleur smartphone 2026")
        String shortDescription,

        @Schema(description = "Description détaillée (HTML)", example = "<p>Description avec <strong>mise en forme</strong></p>")
        String detailedDescription,

        @Schema(description = "Spécifications techniques", example = "[\"6.7 pouces\", \"128 Go\"]")
        List<String> specifications,

        @Schema(description = "URL des images", example = "[\"https://example.com/image1.jpg\"]")
        List<String> images,

        @Schema(description = "ID de la catégorie associée", example = "10")
        @NotNull(message = "L'ID de la catégorie est obligatoire")
        Long categoryId,

        @Schema(description = "Catégorie lisible", example = "Électronique")
        String category,

        @Schema(description = "Slug du produit", example = "smartphone-xyz")
        String slug,

        @Schema(description = "SKU du produit", example = "SKU-12345")
        String sku,

        @Schema(description = "Stock disponible", example = "120")
        @PositiveOrZero(message = "Le stock ne peut pas être négatif")
        Integer stock,

        @Schema(description = "Stock minimum (alerte)", example = "5")
        @PositiveOrZero(message = "Le stock minimum ne peut pas être négatif")
        Integer minStock,

        @Schema(description = "Stock maximum", example = "100")
        @Positive(message = "Le stock maximum doit être positif")
        Integer maxStock,

        @Schema(description = "URL de la miniature", example = "https://example.com/thumbnail.jpg")
        String thumbnailUrl,

        @Schema(description = "Disponibilité", example = "true")
        Boolean isAvailable,

        @Schema(description = "Tags de recommandation", example = "[\"flagship\", \"mobile\"]")
        List<String> tags,

        @Schema(description = "Badge du produit", example = "Nouveau")
        String badge,

        @Schema(description = "Couleur du badge (classe Tailwind)", example = "from-green-500 to-green-600")
        String badgeColor
) {}
