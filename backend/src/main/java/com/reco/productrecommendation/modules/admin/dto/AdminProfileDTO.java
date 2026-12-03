package com.reco.productrecommendation.modules.admin.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Profil administrateur")
public record AdminProfileDTO(
    @Schema(description = "ID de l'administrateur", example = "1")
    Long id,
    @Schema(description = "Email de l'administrateur", example = "admin@example.com")
    String email,
    @Schema(description = "Prénom", example = "Jean")
    String firstName,
    @Schema(description = "Nom", example = "Dupont")
    String lastName,
    @Schema(description = "Téléphone", example = "+33 1 23 45 67 89")
    String phone,
    @Schema(description = "Localisation", example = "Paris, France")
    String location,
    @Schema(description = "Bio")
    String bio,
    @Schema(description = "URL de l'avatar")
    String avatarUrl
) {}
