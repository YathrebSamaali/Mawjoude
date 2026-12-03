package com.reco.productrecommendation.modules.vendor.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "DTO des statistiques vendeur")
public record VendorStatsDTO(
    @Schema(description = "ID du vendeur", example = "1")
    Long vendorId,

    @Schema(description = "Nom de l'entreprise", example = "TechStore Inc.")
    String businessName,

    @Schema(description = "Revenu total", example = "15000.00")
    BigDecimal totalRevenue,

    @Schema(description = "Nombre total de ventes", example = "150")
    Integer totalSales,

    @Schema(description = "Panier moyen", example = "100.00")
    BigDecimal averageOrderValue,

    @Schema(description = "Taux de commission", example = "10.00")
    BigDecimal commissionRate,

    @Schema(description = "Commission totale gagnée", example = "1500.00")
    BigDecimal totalCommissionEarned,

    @Schema(description = "Nombre de produits actifs", example = "25")
    Integer activeProductsCount,

    @Schema(description = "Nombre de produits en stock", example = "20")
    Integer inStockProductsCount,

    @Schema(description = "Nombre de clients", example = "45")
    Integer customerCount,

    @Schema(description = "Statut du vendeur", example = "VERIFIED")
    String status,

    @Schema(description = "Date de dernière connexion")
    LocalDateTime lastLogin,

    @Schema(description = "Date de création")
    LocalDateTime createdAt
) {}
