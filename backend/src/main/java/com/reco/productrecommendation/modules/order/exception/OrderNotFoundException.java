package com.reco.productrecommendation.modules.order.exception;

public class OrderNotFoundException extends RuntimeException {
    public OrderNotFoundException(String message) {
        super(message);
    }

    public OrderNotFoundException(String message, Throwable cause) {
        super(message, cause);
    }

    public static OrderNotFoundException byId(Long id) {
        return new OrderNotFoundException("Commande non trouvée avec l'ID: " + id);
    }

    public static OrderNotFoundException byUserIdAndId(Long userId, Long orderId) {
        return new OrderNotFoundException("Commande " + orderId + " non trouvée pour l'utilisateur " + userId);
    }
}
