package com.reco.productrecommendation.modules.offer.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "Réponse d'une offre promotionnelle")
public record OfferResponseDTO(
    @Schema(description = "ID de l'offre", example = "10")
    Long id,
    @Schema(description = "ID du produit", example = "101")
    Long productId,
    @Schema(description = "Pourcentage de réduction", example = "15.5")
    BigDecimal discountPercent,
    @Schema(description = "Montant de la réduction", example = "10.00")
    BigDecimal discountAmount,
    @Schema(description = "Description de l'offre")
    String description,
    @Schema(description = "Date de début")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    LocalDateTime startDate,
    @Schema(description = "Date de fin")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    LocalDateTime endDate,
    @Schema(description = "Active ou non", example = "true")
    boolean active
) {}
