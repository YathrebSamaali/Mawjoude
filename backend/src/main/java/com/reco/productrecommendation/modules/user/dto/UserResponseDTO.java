package com.reco.productrecommendation.modules.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

@Schema(description = "DTO de réponse utilisateur")
public record UserResponseDTO(
    @Schema(description = "ID de l'utilisateur", example = "1")
    Long id,

    @Schema(description = "Nom complet", example = "Jean Dupont")
    String name,

    @Schema(description = "Email", example = "jean.dupont@example.com")
    String email,

    @Schema(description = "Numéro de téléphone", example = "+33 6 12 34 56 78")
    String phoneNumber,

    @Schema(description = "Adresse", example = "12 rue de Paris")
    String address,

    @Schema(description = "Ville", example = "Paris")
    String city,

    @Schema(description = "Code postal", example = "75001")
    String zipCode,

    @Schema(description = "Statut d'activation", example = "true")
    Boolean active,

    @Schema(description = "Date de création")
    LocalDateTime createdAt,

    @Schema(description = "Date de mise à jour")
    LocalDateTime updatedAt
) {}