package com.reco.productrecommendation.modules.vendor.notification.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Résumé des notifications vendeur")
public record VendorNotificationSummaryDTO(
        @Schema(description = "Nombre total de notifications", example = "24")
        long total,

        @Schema(description = "Nombre de notifications non lues", example = "6")
        long unread,

        @Schema(description = "Nombre de notifications de commande", example = "12")
        long orderCount,

        @Schema(description = "Nombre de notifications système", example = "5")
        long systemCount,

        @Schema(description = "Nombre de notifications promotionnelles", example = "4")
        long promotionCount,

        @Schema(description = "Nombre de notifications de compte", example = "3")
        long accountCount,

        @Schema(description = "Nombre de notifications de stock", example = "2")
        long stockCount,

        @Schema(description = "Nombre de notifications d'avis", example = "3")
        long reviewCount,

        @Schema(description = "Nombre de notifications de produit", example = "1")
        long productCount
) {
}