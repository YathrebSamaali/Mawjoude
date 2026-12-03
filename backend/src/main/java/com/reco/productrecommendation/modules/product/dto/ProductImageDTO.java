package com.reco.productrecommendation.modules.product.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "DTO d'image de produit")
public record ProductImageDTO(
    @Schema(description = "ID de l'image", example = "500")
    Long id,

    @Schema(description = "ID du produit associé", example = "101")
    Long productId,

    @Schema(description = "URL de l'image", example = "https://example.com/image.jpg")
    String imageUrl,

    @Schema(description = "Indique si l'image est principale", example = "true")
    Boolean isPrimary
) {}
