package com.reco.productrecommendation.modules.vendor.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "DTO des analytics détaillés pour vendeur")
public record VendorAnalyticsDTO(
    @Schema(description = "ID du vendeur", example = "1")
    Long vendorId,

    @Schema(description = "Nom de l'entreprise", example = "TechStore Inc.")
    String businessName,

    @Schema(description = "Nombre total de produits", example = "50")
    long totalProducts,

    @Schema(description = "Nombre de produits actifs", example = "45")
    long activeProducts,

    @Schema(description = "Nombre de produits en stock", example = "40")
    long inStockProducts,

    @Schema(description = "Nombre total de commandes", example = "200")
    long totalOrders,

    @Schema(description = "Revenu total", example = "25000.00")
    BigDecimal totalRevenue,

    @Schema(description = "Nombre total de ventes", example = "200")
    int totalSales,

    @Schema(description = "Panier moyen", example = "125.00")
    BigDecimal averageOrderValue,

    @Schema(description = "Nombre total d'avis", example = "150")
    long totalReviews,

    @Schema(description = "Note moyenne", example = "4.5")
    BigDecimal averageRating,

    @Schema(description = "Taux de commission", example = "10.00")
    BigDecimal commissionRate,

    @Schema(description = "Commission totale gagnée", example = "2500.00")
    BigDecimal totalCommission,

    @Schema(description = "Statut vérifié", example = "true")
    Boolean isVerified,

    @Schema(description = "Statut actif", example = "true")
    Boolean isActive,

    @Schema(description = "Âge du compte en jours", example = "365")
    long accountAgeDays,

    @Schema(description = "Jours depuis la dernière connexion", example = "2")
    long daysSinceLastLogin,

    @Schema(description = "Date de création")
    LocalDateTime createdAt,

    @Schema(description = "Date de dernière connexion")
    LocalDateTime lastLogin
) {}