package com.reco.productrecommendation.modules.vendor.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

@Schema(description = "DTO de performance des produits vendeur")
public record VendorProductPerformanceDTO(
    @Schema(description = "ID du produit", example = "1")
    Long productId,

    @Schema(description = "Nom du produit", example = "iPhone 15")
    String productName,

    @Schema(description = "Catégorie", example = "Electronics")
    String category,

    @Schema(description = "Prix", example = "999.99")
    BigDecimal price,

    @Schema(description = "Stock actuel", example = "5")
    Integer stock,

    @Schema(description = "Quantité vendue", example = "150")
    Integer quantitySold,

    @Schema(description = "Revenu généré", example = "149998.50")
    BigDecimal revenue,

    @Schema(description = "Nombre de commandes", example = "120")
    Integer orderCount,

    @Schema(description = "Performance (high, medium, low)", example = "high")
    String performance
) {}
