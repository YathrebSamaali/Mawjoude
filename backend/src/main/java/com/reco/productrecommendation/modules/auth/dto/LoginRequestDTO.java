package com.reco.productrecommendation.modules.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "Requête de connexion utilisateur")
public record LoginRequestDTO(
    @Schema(description = "Email", example = "user@example.com")
    @NotBlank(message = "L'email est requis")
    @Email(message = "L'email doit être valide")
    String email,

    @Schema(description = "Mot de passe", example = "secret123")
    @NotBlank(message = "Le mot de passe est requis")
    String password
) {}