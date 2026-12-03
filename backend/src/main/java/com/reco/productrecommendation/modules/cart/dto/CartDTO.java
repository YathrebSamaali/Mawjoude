package com.reco.productrecommendation.modules.cart.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.util.List;

/**
 * CartDTO - DTO représentant le panier complet d'un utilisateur
 */
@Schema(description = "DTO du panier complet")
public record CartDTO(
    @Schema(description = "ID de l'utilisateur propriétaire du panier")
    Long userId,

    @Schema(description = "Liste des articles du panier")
    List<CartItemDTO> items,

    @Schema(description = "Total du panier")
    BigDecimal total,

    @Schema(description = "Nombre d'articles dans le panier")
    int itemCount
) {
}
