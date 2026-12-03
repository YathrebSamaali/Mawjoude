package com.reco.productrecommendation.modules.product.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Schema(description = "DTO de détail produit")
public record ProductDetailDTO(
    @Schema(description = "ID du produit", example = "101")
    Long id,

    @Schema(description = "Nom du produit", example = "Smartphone XYZ")
    String name,

    @Schema(description = "Marque du produit", example = "Samsung")
    String brand,

    @Schema(description = "Prix du produit", example = "599.99")
    BigDecimal price,

    @Schema(description = "Description complète du produit")
    String description,

    @Schema(description = "Description courte du produit")
    String shortDescription,

    @Schema(description = "Description détaillée (HTML)")
    String detailedDescription,

    @Schema(description = "Stock disponible", example = "120")
    Integer stock,

    @Schema(description = "Stock minimum (alerte)", example = "5")
    Integer minStock,

    @Schema(description = "Stock maximum", example = "100")
    Integer maxStock,

    @Schema(description = "Disponibilité du produit", example = "true")
    Boolean isAvailable,

    @Schema(description = "ID de la catégorie")
    Long categoryId,

    @Schema(description = "Libellé de la catégorie", example = "Électronique")
    String category,

    @Schema(description = "Images du produit")
    List<ProductImageDTO> images,

    @Schema(description = "Spécifications du produit")
    List<ProductSpecificationDTO> specifications,

    @Schema(description = "Tags de recommandation")
    List<String> tags,

    @Schema(description = "URL miniature")
    String thumbnailUrl,

    @Schema(description = "Note moyenne du produit", example = "4.5")
    Float ratingAvg,

    @Schema(description = "Nombre d'avis", example = "120")
    Integer ratingCount,

    @Schema(description = "Score de popularité", example = "7.8")
    Float popularityScore,

    @Schema(description = "Slug du produit", example = "smartphone-xyz")
    String slug,

    @Schema(description = "SKU du produit", example = "SKU-12345")
    String sku,

    @Schema(description = "Date de création")
    LocalDateTime createdAt,

    @Schema(description = "Date de mise à jour")
    LocalDateTime updatedAt,

    @Schema(description = "Badge du produit", example = "Nouveau")
    String badge,

    @Schema(description = "Couleur du badge (classe Tailwind)", example = "from-green-500 to-green-600")
    String badgeColor,

    @Schema(description = "ID du vendeur", example = "1")
    Long vendorId,

    @Schema(description = "Nom du vendeur", example = "TechStore Inc.")
    String vendorName
) {}
