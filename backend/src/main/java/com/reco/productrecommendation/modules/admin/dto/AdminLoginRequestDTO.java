package com.reco.productrecommendation.modules.admin.dto;

import jakarta.validation.constraints.NotBlank;

public record AdminLoginRequestDTO(
        @NotBlank(message = "Le mot de passe administrateur est requis")
        String password
) {
}
