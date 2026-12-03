package com.reco.productrecommendation.modules.review.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

@Schema(description = "Réponse d'un avis produit")
public record ReviewResponseDTO(
    @Schema(description = "ID de l'avis", example = "5001")
    Long id,
    @Schema(description = "ID du produit", example = "101")
    Long productId,
    @Schema(description = "Nom du produit", example = "Smartphone XYZ")
    String productName,
    @Schema(description = "Note (1-5)", example = "4")
    int rating,
    @Schema(description = "Commentaire", example = "Très bon produit")
    String comment,
    @Schema(description = "Email de l'utilisateur", example = "user@example.com")
    String userEmail,
    @Schema(description = "Nom de l'utilisateur", example = "Jean Dupont")
    String userName,
    @Schema(description = "Indique si l'avis a été approuvé par l'administration")
    boolean approved,
    @Schema(description = "Indique si l'avis a été signalé")
    boolean reported,
    @Schema(description = "Réponse du vendeur")
    String vendorResponse,
    @Schema(description = "Date de la réponse du vendeur")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    LocalDateTime vendorResponseAt,
    @Schema(description = "Date de création")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    LocalDateTime createdAt
) {}
