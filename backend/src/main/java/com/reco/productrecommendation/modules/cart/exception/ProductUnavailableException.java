package com.reco.productrecommendation.modules.cart.exception;

public class ProductUnavailableException extends RuntimeException {
    public ProductUnavailableException(String message) {
        super(message);
    }

    public ProductUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }

    public static ProductUnavailableException outOfStock(String productName) {
        return new ProductUnavailableException("Le produit '" + productName + "' n'est plus en stock");
    }

    public static ProductUnavailableException notFound(Long productId) {
        return new ProductUnavailableException("Le produit avec l'ID " + productId + " n'existe pas");
    }

    public static ProductUnavailableException insufficientStock(String productName, int available, int requested) {
        return new ProductUnavailableException(
            "Stock insuffisant pour le produit '" + productName + "'. " +
            "Disponible: " + available + ", Demandé: " + requested
        );
    }
}
