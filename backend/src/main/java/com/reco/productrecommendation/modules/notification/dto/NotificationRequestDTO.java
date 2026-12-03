package com.reco.productrecommendation.modules.notification.dto;

import com.reco.productrecommendation.modules.notification.enums.NotificationChannel;
import com.reco.productrecommendation.modules.notification.enums.NotificationType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Schema(description = "Requête de création d'une notification")
public record NotificationRequestDTO(
        @Schema(description = "ID de l'utilisateur destinataire", example = "42", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotNull(message = "L'ID de l'utilisateur est requis")
        Long userId,

        @Schema(description = "Titre de la notification", example = "Commande confirmée", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "Le titre est requis")
        @Size(max = 255, message = "Le titre ne doit pas dépasser 255 caractères")
        String title,

        @Schema(description = "Message de la notification", example = "Votre commande a bien été enregistrée.", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "Le message est requis")
        String message,

        @Schema(description = "Type de notification", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotNull(message = "Le type est requis")
        NotificationType type,

        @Schema(description = "Canal de livraison", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotNull(message = "Le canal est requis")
        NotificationChannel channel,

        @Schema(description = "Type d'action (ex: VIEW_ORDER, VIEW_PRODUCT, VIEW_VENDOR)", example = "VIEW_ORDER")
        String actionType,

        @Schema(description = "Type d'entité concernée (ex: ORDER, PRODUCT, VENDOR)", example = "ORDER")
        String entityType,

        @Schema(description = "ID de l'entité concernée", example = "123")
        Long entityId,

        @Schema(description = "URL de redirection pour l'action", example = "/orders/123")
        String actionUrl
) {
}
