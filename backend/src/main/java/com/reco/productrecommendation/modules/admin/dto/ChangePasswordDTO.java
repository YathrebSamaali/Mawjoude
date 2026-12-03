package com.reco.productrecommendation.modules.admin.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "DTO pour le changement de mot de passe administrateur")
public record ChangePasswordDTO(
    @Schema(description = "Mot de passe actuel", example = "oldPassword123")
    @NotBlank(message = "Le mot de passe actuel est requis")
    String currentPassword,

    @Schema(description = "Nouveau mot de passe", example = "newPassword456")
    @NotBlank(message = "Le nouveau mot de passe est requis")
    @Size(min = 8, message = "Le nouveau mot de passe doit contenir au moins 8 caractères")
    String newPassword,

    @Schema(description = "Confirmation du nouveau mot de passe", example = "newPassword456")
    @NotBlank(message = "La confirmation du mot de passe est requise")
    String confirmPassword
) {}
