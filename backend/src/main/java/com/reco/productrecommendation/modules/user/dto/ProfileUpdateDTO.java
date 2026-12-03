package com.reco.productrecommendation.modules.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Schema(description = "DTO de mise à jour du profil")
public record ProfileUpdateDTO(
    @Schema(description = "Nom complet", example = "Jean Dupont")
    @Size(min = 2, max = 100, message = "Le nom doit contenir entre 2 et 100 caractères")
    String name,

    @Schema(description = "Email", example = "jean.dupont@example.com")
    @Email(message = "L'email doit être valide")
    String email,

    @Schema(description = "Numéro de téléphone (8 chiffres, optionnel)", example = "+216 20 123 456")
    @Pattern(regexp = "^$|^(?:\\+216|00216)?[\\s\\-]*[2-9][0-9](?:[\\s\\-]*[0-9]){6}$",
             message = "Le numéro de téléphone doit être un numéro tunisien valide (8 chiffres, avec ou sans préfixe +216/00216)")
    String phoneNumber,

    @Schema(description = "Adresse", example = "123 Rue de Paris")
    @Size(max = 255, message = "L'adresse ne doit pas dépasser 255 caractères")
    String address,

    @Schema(description = "Ville", example = "Tunis")
    @Size(max = 100, message = "La ville ne doit pas dépasser 100 caractères")
    String city,

    @Schema(description = "Code postal", example = "1001")
    @Size(max = 20, message = "Le code postal ne doit pas dépasser 20 caractères")
    String zipCode,

    @Schema(description = "URL de l'image de profil", example = "https://example.com/avatar.jpg")
    @Pattern(regexp = "^$|^https?://.*", message = "L'image de profil doit être une URL valide")
    String profileImage
) {}