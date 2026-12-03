package com.reco.productrecommendation.modules.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import java.util.Map;

@Schema(description = "DTO de profil utilisateur")
public record UserProfileDTO(
    @Schema(description = "ID de l'utilisateur")
    Long id,

    @Schema(description = "Nom complet")
    String name,

    @Schema(description = "Email")
    String email,

    @Schema(description = "Numéro de téléphone")
    String phoneNumber,

    @Schema(description = "Adresse")
    String address,

    @Schema(description = "Ville")
    String city,

    @Schema(description = "Code postal")
    String zipCode,

    @Schema(description = "URL de l'image de profil")
    String profileImage,

    @Schema(description = "Préférences utilisateur")
    Map<String, String> preferences,

    @Schema(description = "Date de création")
    LocalDateTime createdAt,

    @Schema(description = "Date de mise à jour")
    LocalDateTime updatedAt
) {}