package com.reco.productrecommendation.modules.vendor.notification.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.reco.productrecommendation.modules.notification.enums.NotificationChannel;
import com.reco.productrecommendation.modules.notification.enums.NotificationStatus;
import com.reco.productrecommendation.modules.notification.enums.NotificationType;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

@Schema(description = "Réponse d'une notification vendeur")
public record VendorNotificationResponseDTO(
        @Schema(description = "ID de la notification", example = "1")
        Long id,

        @Schema(description = "Titre de la notification", example = "Nouvelle commande")
        String title,

        @Schema(description = "Message de la notification")
        String message,

        @Schema(description = "Type de notification", type = "string", example = "ORDER")
        NotificationType type,

        @Schema(description = "Canal de livraison", type = "string", example = "INTERNAL")
        NotificationChannel channel,

        @Schema(description = "Indique si la notification a été lue")
        boolean read,

        @Schema(description = "Statut de la notification", type = "string", example = "PENDING")
        NotificationStatus status,

        @Schema(description = "Date de création")
        @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
        LocalDateTime createdAt,

        @Schema(description = "Type d'action (ex: VIEW_ORDER, VIEW_PRODUCT)", example = "VIEW_ORDER")
        String actionType,

        @Schema(description = "Type d'entité concernée (ex: ORDER, PRODUCT)", example = "ORDER")
        String entityType,

        @Schema(description = "ID de l'entité concernée", example = "123")
        Long entityId,

        @Schema(description = "URL de redirection pour l'action", example = "/vendor/orders/123")
        String actionUrl
) {
}