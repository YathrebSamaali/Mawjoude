package com.reco.productrecommendation.modules.vendor.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

@Schema(description = "DTO des ventes par catégorie pour vendeur")
public record VendorSalesByCategoryDTO(
    @Schema(description = "Catégorie", example = "Electronics")
    String category,

    @Schema(description = "Nombre de produits vendus", example = "500")
    Integer productsSold,

    @Schema(description = "Revenu généré", example = "50000.00")
    BigDecimal revenue,

    @Schema(description = "Pourcentage du total", example = "35.5")
    BigDecimal percentage
) {}
