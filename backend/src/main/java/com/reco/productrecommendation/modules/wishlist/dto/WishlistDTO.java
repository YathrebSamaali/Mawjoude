package com.reco.productrecommendation.modules.wishlist.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

@Schema(description = "DTO de liste de souhaits")
public record WishlistDTO(
    @Schema(description = "ID du favori", example = "820")
    Long id,

    @Schema(description = "ID de l'utilisateur", example = "101")
    Long userId,

    @Schema(description = "ID du produit", example = "202")
    Long productId,

    @Schema(description = "Date d'ajout")
    LocalDateTime createdAt
) {}
