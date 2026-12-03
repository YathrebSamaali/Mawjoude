package com.reco.productrecommendation.modules.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Requête de changement de mot de passe")
public record ChangePasswordRequestDTO(
        @Schema(description = "Ancien mot de passe", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "L'ancien mot de passe est requis")
        String oldPassword,

        @Schema(description = "Nouveau mot de passe", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "Le nouveau mot de passe est requis")
        @Size(min = 8, message = "Le mot de passe doit contenir au moins 8 caractères")
        String newPassword,

        @Schema(description = "Confirmation du nouveau mot de passe", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "La confirmation du mot de passe est requise")
        String confirmPassword
) {
}
