package com.reco.productrecommendation.modules.admin.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "DTO pour les alertes du tableau de bord admin")
public record DashboardAlertsDTO(
    @Schema(description = "Nombre de produits en rupture de stock", example = "15")
    long lowStockProducts,
    @Schema(description = "Nombre de vendeurs suspendus", example = "3")
    long suspendedVendors,
    @Schema(description = "Nombre de demandes vendeurs en attente", example = "5")
    long pendingVendors
) {}
