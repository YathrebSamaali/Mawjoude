package com.reco.productrecommendation.modules.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "Requête de réinitialisation de mot de passe")
public record ForgotPasswordRequestDTO(
    @Schema(description = "Email de l'utilisateur", example = "user@example.com")
    @NotBlank(message = "L'email est requis")
    @Email(message = "L'email doit être valide")
    String email
) {}
