package com.reco.productrecommendation.modules.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Réponse de connexion")
public record LoginResponseDTO(
    @Schema(description = "Jeton JWT")
    String token,
    
    @Schema(description = "Type de jeton", example = "Bearer")
    String tokenType,
    
    @Schema(description = "Email de l'utilisateur")
    String email,
    
    @Schema(description = "Nom de l'utilisateur")
    String name,
    
    @Schema(description = "Refresh token")
    String refreshToken
) {}