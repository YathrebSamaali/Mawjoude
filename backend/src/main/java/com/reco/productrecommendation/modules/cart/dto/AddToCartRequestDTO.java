package com.reco.productrecommendation.modules.cart.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/**
 * Requête d'ajout d'un produit au panier
 */
public record AddToCartRequestDTO(
    @Schema(description = "ID du produit", required = true, example = "101")
    @NotNull(message = "L'ID du produit est requis")
    Long productId,

    @Schema(description = "Quantité", example = "1")
    @Positive(message = "La quantité doit être positive")
    Integer quantity
) {}
