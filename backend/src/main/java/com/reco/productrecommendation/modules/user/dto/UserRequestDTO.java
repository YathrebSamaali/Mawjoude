package com.reco.productrecommendation.modules.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "DTO de requête utilisateur")
public record UserRequestDTO(
    @Schema(description = "Email", example = "jean.dupont@example.com")
    @NotBlank(message = "L'email est requis")
    @Email(message = "L'email doit être valide")
    String email,

    @Schema(description = "Mot de passe", example = "secret123")
    String password,

    @Schema(description = "Nom complet", example = "Jean Dupont")
    @NotBlank(message = "Le nom est requis")
    String name,

    @Schema(description = "Numéro de téléphone", example = "+33 6 12 34 56 78")
    String phoneNumber,

    @Schema(description = "Adresse", example = "123 Rue de Paris")
    String address,

    @Schema(description = "Ville", example = "Paris")
    String city,

    @Schema(description = "Code postal", example = "75001")
    String zipCode
) {}