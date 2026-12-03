package com.reco.productrecommendation.modules.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "DTO de changement de mot de passe")
public record PasswordChangeDTO(
    @Schema(description = "Mot de passe actuel")
    @NotBlank(message = "Le mot de passe actuel est requis")
    String currentPassword,

    @Schema(description = "Nouveau mot de passe")
    @NotBlank(message = "Le nouveau mot de passe est requis")
    @Size(min = 6, message = "Le nouveau mot de passe doit contenir au moins 6 caractères")
    String newPassword
) {}