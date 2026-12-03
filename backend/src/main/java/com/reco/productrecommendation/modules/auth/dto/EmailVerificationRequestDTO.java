package com.reco.productrecommendation.modules.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "Requête de vérification email")
public record EmailVerificationRequestDTO(

    @Schema(description = "Token de vérification email", example = "abc123xyz")
    @NotBlank(message = "Le token de vérification est requis")
    String token

) {}
