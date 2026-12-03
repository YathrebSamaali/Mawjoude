package com.reco.productrecommendation.modules.product.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.util.List;

@Schema(description = "Réponse d'un produit")
public record ProductResponseDTO(
    @Schema(description = "ID du produit", example = "101")
    Long id,
    @Schema(description = "Nom", example = "Smartphone XYZ")
    String name,
    @Schema(description = "Marque", example = "Samsung")
    String brand,
    @Schema(description = "Prix", example = "599.99")
    BigDecimal price,
    @Schema(description = "Description")
    String description,
    @Schema(description = "Description détaillée (HTML)")
    String detailedDescription,
    @Schema(description = "Spécifications")
    List<String> specifications,
    @Schema(description = "Images")
    List<String> images,
    @Schema(description = "Tags de recommandation")
    List<String> tags,
    @Schema(description = "ID de la catégorie", example = "10")
    Long categoryId,
    @Schema(description = "Catégorie", example = "Électronique")
    String category,
    @Schema(description = "URL miniature")
    String thumbnailUrl,
    @Schema(description = "Prix calculé avec offre active (si applicable)", example = "499.99")
    BigDecimal calculatedPrice,
    @Schema(description = "Stock disponible")
    Integer stock,
    @Schema(description = "Stock minimum (alerte)", example = "5")
    Integer minStock,
    @Schema(description = "Stock maximum", example = "100")
    Integer maxStock,
    @Schema(description = "Statut du stock (En stock, Stock faible, Rupture de stock)")
    String stockStatus,
    @Schema(description = "Note moyenne")
    Float ratingAvg,
    @Schema(description = "Nombre d'avis")
    Integer ratingCount,
    @Schema(description = "Score de popularité")
    Float popularityScore,
    @Schema(description = "Slug")
    String slug,
    @Schema(description = "SKU")
    String sku,
    @Schema(description = "Disponible", example = "true")
    boolean available,
    @Schema(description = "Badge du produit", example = "Nouveau")
    String badge,
    @Schema(description = "Couleur du badge (classe Tailwind)", example = "from-green-500 to-green-600")
    String badgeColor,
    @Schema(description = "Badges actifs calcules dynamiquement")
    List<ProductBadgeDTO> badges
) {}
