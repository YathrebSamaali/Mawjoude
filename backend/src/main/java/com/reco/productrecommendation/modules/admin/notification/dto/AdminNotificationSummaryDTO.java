package com.reco.productrecommendation.modules.admin.notification.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Résumé des notifications administrateur")
public record AdminNotificationSummaryDTO(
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
        long accountCount
) {
}
