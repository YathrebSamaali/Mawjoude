package com.reco.productrecommendation.modules.product.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "DTO de spécification de produit")
public record ProductSpecificationDTO(
    @Schema(description = "ID de la spécification", example = "420")
    Long id,

    @Schema(description = "ID du produit associé", example = "101")
    Long productId,

    @Schema(description = "Clé de la spécification", example = "Couleur")
    String specKey,

    @Schema(description = "Valeur de la spécification", example = "Noir")
    String specValue
) {}
