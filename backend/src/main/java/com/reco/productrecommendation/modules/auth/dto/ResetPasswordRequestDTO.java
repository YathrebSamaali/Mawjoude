package com.reco.productrecommendation.modules.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Requête de réinitialisation de mot de passe avec code")
public record ResetPasswordRequestDTO(
    @Schema(description = "Email de l'utilisateur", example = "user@example.com")
    @NotBlank(message = "L'email est requis")
    String email,

    @Schema(description = "Code de vérification reçu par email", example = "123456")
    @NotBlank(message = "Le code de vérification est requis")
    @Size(min = 6, max = 6, message = "Le code doit contenir exactement 6 chiffres")
    String code,

    @Schema(description = "Nouveau mot de passe", example = "NewSecurePassword123!")
    @NotBlank(message = "Le nouveau mot de passe est requis")
    @Size(min = 8, message = "Le mot de passe doit contenir au moins 8 caractères")
    String newPassword
) {}
