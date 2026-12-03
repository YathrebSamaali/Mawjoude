package com.reco.productrecommendation.modules.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Schema(description = "Requête d'inscription utilisateur")
public record RegisterRequestDTO(

    @Schema(description = "Nom complet", example = "Jean Dupont")
    @NotBlank(message = "Le nom est requis")
    @Size(min = 2, max = 100, message = "Le nom doit contenir entre 2 et 100 caractères")
    String name,

    @Schema(description = "Email", example = "jean.dupont@example.com")
    @NotBlank(message = "L'email est requis")
    @Email(message = "L'email doit être valide")
    String email,

    @Schema(description = "Mot de passe (minimum 8 caractères)", example = "SecurePass123!")
    @NotBlank(message = "Le mot de passe est requis")
    @Size(min = 8, message = "Le mot de passe doit contenir au moins 8 caractères")
    @Pattern(regexp = "^(?=.*[a-zA-Z])(?=.*\\d).{8,}$",
             message = "Le mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre")
    String password,

    @Schema(description = "Numéro de téléphone (8 chiffres, optionnel)", example = "+216 20 123 456")
    @Pattern(regexp = "^$|^(?:\\+216|00216)?[\\s\\-]*[2-9][0-9](?:[\\s\\-]*[0-9]){6}$",
             message = "Le numéro de téléphone doit être un numéro tunisien valide (8 chiffres, avec ou sans préfixe +216/00216)")
    String phoneNumber,

    @Schema(description = "Adresse", example = "123 Rue de Paris")
    String address

) {}