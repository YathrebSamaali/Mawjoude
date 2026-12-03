package com.reco.productrecommendation.modules.session.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

@Schema(description = "DTO de session utilisateur")
public record SessionDTO(
    @Schema(description = "ID de la session", example = "230")
    Long id,

    @Schema(description = "ID de l'utilisateur")
    Long userId,

    @Schema(description = "Identifiant de session", example = "session-abc-123")
    String sessionId,

    @Schema(description = "Dernière activité")
    LocalDateTime lastActivity,

    @Schema(description = "Adresse IP du client", example = "192.168.1.10")
    String ipAddress,

    @Schema(description = "User agent du navigateur")
    String userAgent,

    @Schema(description = "Type de dispositif", example = "DESKTOP")
    String deviceType,

    @Schema(description = "Date de création de la session")
    LocalDateTime createdAt
) {}
