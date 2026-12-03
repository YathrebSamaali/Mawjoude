package com.reco.productrecommendation.modules.auth.dto;

import com.reco.productrecommendation.modules.user.dto.UserResponseDTO;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Réponse d'authentification")
public record AuthResponseDTO(
    @Schema(description = "Jeton d'accès JWT")
    String token,

    @Schema(description = "Type de jeton", example = "Bearer")
    String tokenType,

    @Schema(description = "Durée de validité en millisecondes")
    long expiresIn,

    @Schema(description = "Utilisateur connecté")
    UserResponseDTO user,

    @Schema(description = "Refresh token")
    String refreshToken
) {}