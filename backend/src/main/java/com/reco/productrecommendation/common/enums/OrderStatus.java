package com.reco.productrecommendation.common.enums;

import com.fasterxml.jackson.annotation.JsonCreator;

/**
 * Énumération des statuts de commande
 */
public enum OrderStatus {
    PENDING("En attente"),
    CONFIRMED("Confirmée"),
    PROCESSING("En traitement"),
    SHIPPED("Expédiée"),
    DELIVERED("Livrée"),
    COMPLETED("Terminée"),
    CANCELLED("Annulée"),
    RETURNED("Retournée"),
    REFUNDED("Remboursée");

    private final String description;

    OrderStatus(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }

    @JsonCreator
    public static OrderStatus fromValue(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Order status ne peut pas être nul ou vide");
        }

        for (OrderStatus status : values()) {
            if (status.name().equalsIgnoreCase(value)) {
                return status;
            }
        }

        throw new IllegalArgumentException("Unknown order status: " + value);
    }
}
