package com.reco.productrecommendation.modules.order.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(description = "Réponse multi-commandes pour le checkout multi-vendeurs")
public record MultiOrderResponseDTO(
    @Schema(description = "Référence de transaction commune à toutes les commandes")
    String transactionReference,
    
    @Schema(description = "Nombre de commandes créées")
    int orderCount,
    
    @Schema(description = "Liste de toutes les commandes créées (une par vendeur)")
    List<OrderResponseDTO> orders,
    
    @Schema(description = "Montant total global de toutes les commandes")
    java.math.BigDecimal globalTotal
) {
    public MultiOrderResponseDTO {
        if (orders == null) {
            orders = List.of();
        }
        orderCount = orders.size();
        if (transactionReference == null || transactionReference.isBlank()) {
            transactionReference = generateTransactionReference();
        }
        if (globalTotal == null) {
            globalTotal = orders.stream()
                .map(OrderResponseDTO::total)
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);
        }
    }
    
    private static String generateTransactionReference() {
        return "TXN-" + System.currentTimeMillis() + "-" + (int)(Math.random() * 10000);
    }
}
