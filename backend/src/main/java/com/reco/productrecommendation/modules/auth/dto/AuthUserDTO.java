package com.reco.productrecommendation.modules.auth.dto;

// Role removed from users; keep as string if needed by admin workflows
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

@Schema(description = "Données d'utilisateur authentifié")
public record AuthUserDTO(
        @Schema(description = "Identifiant de l'utilisateur") Long id,
        @Schema(description = "Email de l'utilisateur") String email,
        @Schema(description = "Statut actif") boolean active,
        @Schema(description = "Date de création") LocalDateTime createdAt,
        @Schema(description = "Date de dernière mise à jour") LocalDateTime updatedAt
) {
}
