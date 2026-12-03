package com.reco.productrecommendation.modules.cart.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * CartItemDTO - DTO pour un article du panier
 */
@Schema(description = "DTO d'un article du panier")
public record CartItemDTO(
    @Schema(description = "ID de l'article du panier")
    Long id,

    @Schema(description = "ID du produit", required = true)
    @NotNull(message = "L'ID du produit est requis")
    Long productId,

    @Schema(description = "Nom du produit")
    String productName,

    @Schema(description = "Prix unitaire du produit", required = true)
    @NotNull(message = "Le prix unitaire est requis")
    BigDecimal unitPrice,

    @Schema(description = "Prix promotionnel du produit (si applicable)")
    BigDecimal promotionPrice,

    @Schema(description = "Quantité du produit", required = true, example = "1")
    @NotNull(message = "La quantité est requise")
    @Positive(message = "La quantité doit être positive")
    int quantity,

    @Schema(description = "Prix total (unitPrice * quantity)")
    BigDecimal totalPrice,

    @Schema(description = "Date d'ajout au panier")
    LocalDateTime addedAt,

    @Schema(description = "Date de dernière mise à jour")
    LocalDateTime updatedAt
) {
    public CartItemDTO(Long productId, int quantity) {
        this(null, productId, null, null, null, quantity, null, null, null);
    }
}
