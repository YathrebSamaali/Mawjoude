package com.reco.productrecommendation.modules.order.exception;

public class InsufficientStockException extends RuntimeException {
    public InsufficientStockException(String message) {
        super(message);
    }

    public InsufficientStockException(String message, Throwable cause) {
        super(message, cause);
    }

    public static InsufficientStockException forProduct(String productName, int requested, int available) {
        return new InsufficientStockException(
            "Stock insuffisant pour '" + productName + "'. Demandé: " + requested + ", disponible: " + available
        );
    }

    public static InsufficientStockException productOutOfStock(String productName) {
        return new InsufficientStockException("Le produit '" + productName + "' n'est pas en stock");
    }
}
