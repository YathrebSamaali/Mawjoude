package com.reco.productrecommendation.modules.cart.exception;

public class CartItemNotFoundException extends RuntimeException {
    public CartItemNotFoundException(String message) {
        super(message);
    }

    public CartItemNotFoundException(String message, Throwable cause) {
        super(message, cause);
    }

    public static CartItemNotFoundException byProductId(Long userId, Long productId) {
        return new CartItemNotFoundException("Article du panier non trouvé pour l'utilisateur " + userId + " et le produit " + productId);
    }

    public static CartItemNotFoundException byId(Long id) {
        return new CartItemNotFoundException("Article du panier non trouvé avec l'ID: " + id);
    }
}
