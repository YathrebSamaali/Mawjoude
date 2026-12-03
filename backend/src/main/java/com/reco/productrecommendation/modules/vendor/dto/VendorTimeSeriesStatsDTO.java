package com.reco.productrecommendation.modules.vendor.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDate;

@Schema(description = "DTO des statistiques chronologiques pour vendeur")
public record VendorTimeSeriesStatsDTO(
    @Schema(description = "ID du vendeur", example = "1")
    Long vendorId,

    @Schema(description = "Période (day, week, month, year)", example = "month")
    String period,

    @Schema(description = "Liste des points de données")
    java.util.List<DataPoint> dataPoints,

    @Schema(description = "Revenu total sur la période")
    BigDecimal totalRevenue,

    @Schema(description = "Nombre total de commandes sur la période")
    Integer totalOrders,

    @Schema(description = "Nombre total de produits vendus")
    Integer totalProductsSold,

    @Schema(description = "Taux de conversion sur la période")
    BigDecimal conversionRate
) {
    public record DataPoint(
        @Schema(description = "Date du point")
        LocalDate date,

        @Schema(description = "Revenu")
        BigDecimal revenue,

        @Schema(description = "Nombre de commandes")
        Integer orders,

        @Schema(description = "Produits vendus")
        Integer productsSold,

        @Schema(description = "Visites (pour calcul de conversion)")
        Integer visits
    ) {}
}
