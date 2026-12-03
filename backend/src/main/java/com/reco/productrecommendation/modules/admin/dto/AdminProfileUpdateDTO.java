package com.reco.productrecommendation.modules.admin.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

@Schema(description = "DTO pour la mise à jour du profil administrateur")
public record AdminProfileUpdateDTO(
    @Schema(description = "Prénom", example = "Jean")
    @Size(max = 100, message = "Le prénom ne peut pas dépasser 100 caractères")
    String firstName,

    @Schema(description = "Nom", example = "Dupont")
    @Size(max = 100, message = "Le nom ne peut pas dépasser 100 caractères")
    String lastName,

    @Schema(description = "Téléphone", example = "+33 1 23 45 67 89")
    @Size(max = 20, message = "Le numéro de téléphone ne peut pas dépasser 20 caractères")
    String phone,

    @Schema(description = "Localisation", example = "Paris, France")
    @Size(max = 255, message = "La localisation ne peut pas dépasser 255 caractères")
    String location,

    @Schema(description = "Bio")
    String bio
) {}
