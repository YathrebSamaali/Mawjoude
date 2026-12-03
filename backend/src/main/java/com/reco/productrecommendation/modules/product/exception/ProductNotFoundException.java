package com.reco.productrecommendation.modules.product.exception;

public class ProductNotFoundException extends RuntimeException {
    public ProductNotFoundException(Long productId) {
        super("Produit non trouvé avec l'ID: " + productId);
    }

    public ProductNotFoundException(String message) {
        super(message);
    }

    public static ProductNotFoundException byId(Long productId) {
        return new ProductNotFoundException(productId);
    }
}
