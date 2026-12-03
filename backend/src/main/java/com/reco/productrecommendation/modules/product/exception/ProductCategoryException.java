package com.reco.productrecommendation.modules.product.exception;

public class ProductCategoryException extends RuntimeException {
    public ProductCategoryException(Long categoryId) {
        super("Catégorie introuvable avec l'ID: " + categoryId);
    }

    public ProductCategoryException(String message) {
        super(message);
    }
}
