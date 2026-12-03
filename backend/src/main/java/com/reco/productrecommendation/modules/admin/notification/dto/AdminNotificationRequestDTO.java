package com.reco.productrecommendation.modules.admin.notification.dto;

import com.reco.productrecommendation.modules.notification.enums.NotificationChannel;
import com.reco.productrecommendation.modules.notification.enums.NotificationType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Schema(description = "Requête de création d'une notification administrateur")
public record AdminNotificationRequestDTO(
        @Schema(description = "Titre de la notification", example = "Nouvelle commande", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "Le titre est requis")
        @Size(max = 255, message = "Le titre ne doit pas dépasser 255 caractères")
        String title,

        @Schema(description = "Message de la notification", example = "Une nouvelle commande a été passée.", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "Le message est requis")
        String message,

        @Schema(description = "Type de notification", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotNull(message = "Le type est requis")
        NotificationType type,

        @Schema(description = "Canal de livraison", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotNull(message = "Le canal est requis")
        NotificationChannel channel
) {
}
