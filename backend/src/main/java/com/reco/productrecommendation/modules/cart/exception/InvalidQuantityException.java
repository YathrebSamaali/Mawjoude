package com.reco.productrecommendation.modules.cart.exception;

public class InvalidQuantityException extends RuntimeException {
    public InvalidQuantityException(String message) {
        super(message);
    }

    public InvalidQuantityException(String message, Throwable cause) {
        super(message, cause);
    }

    public static InvalidQuantityException zeroOrNegative() {
        return new InvalidQuantityException("La quantité doit être positive");
    }

    public static InvalidQuantityException exceedsStock(int requestedQuantity, int availableStock) {
        return new InvalidQuantityException("Quantité demandée (" + requestedQuantity + ") dépasse le stock disponible (" + availableStock + ")");
    }
}
