package com.reco.productrecommendation.modules.admin.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Réponse d'authentification admin")
public record AdminAuthResponseDTO(
    @Schema(description = "Jeton d'accès JWT")
    String token,

    @Schema(description = "Type de jeton", example = "Bearer")
    String tokenType,

    @Schema(description = "Durée de validité en millisecondes")
    long expiresIn,

    @Schema(description = "Administrateur connecté")
    AdminProfileDTO admin,

    @Schema(description = "Refresh token")
    String refreshToken
) {}
