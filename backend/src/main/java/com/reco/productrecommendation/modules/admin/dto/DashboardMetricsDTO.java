package com.reco.productrecommendation.modules.admin.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "Métriques du tableau de bord admin")
public record DashboardMetricsDTO(
    @Schema(description = "Nombre total d'utilisateurs", example = "1500")
    long totalUsers,
    @Schema(description = "Nombre d'utilisateurs actifs", example = "1200")
    long activeUsers,
    @Schema(description = "Nombre total de clients", example = "1400")
    long totalClients,
    @Schema(description = "Nombre total de vendeurs", example = "50")
    long totalVendors,
    @Schema(description = "Nombre de vendeurs en attente", example = "5")
    long pendingVendors,
    @Schema(description = "Nombre de vendeurs approuvés", example = "40")
    long approvedVendors,
    @Schema(description = "Nombre de vendeurs rejetés", example = "3")
    long rejectedVendors,
    @Schema(description = "Nombre de vendeurs suspendus", example = "2")
    long suspendedVendors,
    @Schema(description = "Nombre total de boutiques actives", example = "40")
    long activeShops,
    @Schema(description = "Nombre total de produits", example = "5000")
    long totalProducts,
    @Schema(description = "Nombre de produits actifs", example = "4500")
    long activeProducts,
    @Schema(description = "Nombre de produits inactifs", example = "500")
    long inactiveProducts,
    @Schema(description = "Nombre de produits avec stock faible", example = "50")
    long lowStockProducts,
    @Schema(description = "Nombre de produits épuisés", example = "20")
    long outOfStockProducts,
    @Schema(description = "Nombre total de commandes", example = "10000")
    long totalOrders,
    @Schema(description = "Nombre de commandes en attente", example = "50")
    long pendingOrders,
    @Schema(description = "Nombre de commandes en préparation", example = "100")
    long processingOrders,
    @Schema(description = "Nombre de commandes expédiées", example = "200")
    long shippedOrders,
    @Schema(description = "Nombre de livraisons", example = "9500")
    long deliveredOrders,
    @Schema(description = "Nombre de commandes annulées", example = "150")
    long cancelledOrders,
    @Schema(description = "Nombre de livraisons en cours", example = "150")
    long activeDeliveries,
    @Schema(description = "Revenu total", example = "150000.00")
    BigDecimal totalRevenue,
    @Schema(description = "Revenu mensuel", example = "15000.00")
    BigDecimal monthlyRevenue,
    @Schema(description = "Total des commissions marketplace", example = "15000.00")
    BigDecimal totalCommissions,
    @Schema(description = "Commissions mensuelles", example = "1500.00")
    BigDecimal monthlyCommissions,
    @Schema(description = "Montant total des remboursements", example = "5000.00")
    BigDecimal totalRefunds,
    @Schema(description = "Nombre de retours", example = "25")
    long totalReturns,
    @Schema(description = "Nombre de litiges", example = "10")
    long totalDisputes,
    @Schema(description = "Période de début des statistiques")
    LocalDateTime periodStart,
    @Schema(description = "Période de fin des statistiques")
    LocalDateTime periodEnd
) {}
