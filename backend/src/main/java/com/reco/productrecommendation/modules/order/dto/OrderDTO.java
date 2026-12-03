package com.reco.productrecommendation.modules.order.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Schema(description = "DTO de commande")
public record OrderDTO(
    @Schema(description = "ID de la commande", example = "5001")
    Long id,

    @Schema(description = "ID de l'utilisateur", example = "101")
    Long userId,

    @Schema(description = "Articles de la commande")
    List<OrderItemDTO> items,

    @Schema(description = "Sous-total de la commande (sans frais de livraison)", example = "1299.99")
    BigDecimal subtotal,

    @Schema(description = "Frais de livraison", example = "7.00")
    BigDecimal deliveryFee,

    @Schema(description = "Total de la commande (avec frais de livraison)", example = "1306.99")
    BigDecimal total,

    @Schema(description = "Statut de la commande", example = "PENDING")
    String status,

    @Schema(description = "Date de création")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    LocalDateTime createdAt,

    @Schema(description = "Date de mise à jour")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    LocalDateTime updatedAt
) {}
