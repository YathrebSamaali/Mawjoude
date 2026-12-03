package com.reco.productrecommendation.modules.analytics.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;

@Schema(description = "Statistiques de dashboard administrateur")
public final class DashboardStats {

    @Schema(description = "Nombre total d'utilisateurs", example = "120")
    private final long totalUsers;

    @Schema(description = "Nombre total de produits", example = "250")
    private final long totalProducts;

    @Schema(description = "Nombre total de commandes", example = "450")
    private final long totalOrders;

    @Schema(description = "Revenu total généré par les commandes livrées", example = "15240.75")
    private final BigDecimal revenue;

    @Schema(description = "Taux de conversion panier → achat", example = "0.1825")
    private final BigDecimal conversionRate;

    @Schema(description = "Meilleurs produits vendus")
    private final List<BestSellingProductDTO> bestSellingProducts;

    @Schema(description = "Page actuelle des meilleurs produits", example = "0")
    private final int page;

    @Schema(description = "Taille de page demandée", example = "10")
    private final int size;

    @Schema(description = "Nombre total de produits vendus différents")
    private final long bestSellingTotalItems;

    public DashboardStats(long totalUsers,
                          long totalProducts,
                          long totalOrders,
                          BigDecimal revenue,
                          BigDecimal conversionRate,
                          List<BestSellingProductDTO> bestSellingProducts,
                          int page,
                          int size,
                          long bestSellingTotalItems) {
        this.totalUsers = totalUsers;
        this.totalProducts = totalProducts;
        this.totalOrders = totalOrders;
        this.revenue = revenue;
        this.conversionRate = conversionRate;
        this.bestSellingProducts = bestSellingProducts;
        this.page = page;
        this.size = size;
        this.bestSellingTotalItems = bestSellingTotalItems;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public long getTotalProducts() {
        return totalProducts;
    }

    public long getTotalOrders() {
        return totalOrders;
    }

    public BigDecimal getRevenue() {
        return revenue;
    }

    public BigDecimal getConversionRate() {
        return conversionRate;
    }

    public List<BestSellingProductDTO> getBestSellingProducts() {
        return bestSellingProducts;
    }

    public int getPage() {
        return page;
    }

    public int getSize() {
        return size;
    }

    public long getBestSellingTotalItems() {
        return bestSellingTotalItems;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        DashboardStats that = (DashboardStats) o;
        return totalUsers == that.totalUsers &&
                totalProducts == that.totalProducts &&
                totalOrders == that.totalOrders &&
                page == that.page &&
                size == that.size &&
                bestSellingTotalItems == that.bestSellingTotalItems &&
                Objects.equals(revenue, that.revenue) &&
                Objects.equals(conversionRate, that.conversionRate) &&
                Objects.equals(bestSellingProducts, that.bestSellingProducts);
    }

    @Override
    public int hashCode() {
        return Objects.hash(totalUsers, totalProducts, totalOrders, revenue, conversionRate, bestSellingProducts, page, size, bestSellingTotalItems);
    }

    @Override
    public String toString() {
        return "DashboardStats{" +
                "totalUsers=" + totalUsers +
                ", totalProducts=" + totalProducts +
                ", totalOrders=" + totalOrders +
                ", revenue=" + revenue +
                ", conversionRate=" + conversionRate +
                ", bestSellingProducts=" + bestSellingProducts +
                ", page=" + page +
                ", size=" + size +
                ", bestSellingTotalItems=" + bestSellingTotalItems +
                '}';
    }
}
