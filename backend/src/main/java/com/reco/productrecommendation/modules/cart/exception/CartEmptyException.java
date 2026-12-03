package com.reco.productrecommendation.modules.cart.exception;

public class CartEmptyException extends RuntimeException {
    public CartEmptyException(String message) {
        super(message);
    }

    public CartEmptyException(String message, Throwable cause) {
        super(message, cause);
    }

    public static CartEmptyException cannotCheckout() {
        return new CartEmptyException("Le panier est vide, impossible de confirmer la commande");
    }

    public static CartEmptyException alreadyEmpty() {
        return new CartEmptyException("Le panier est déjà vide");
    }
}
