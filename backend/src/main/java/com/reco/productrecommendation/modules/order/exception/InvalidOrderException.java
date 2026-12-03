package com.reco.productrecommendation.modules.order.exception;

public class InvalidOrderException extends RuntimeException {
    public InvalidOrderException(String message) {
        super(message);
    }

    public InvalidOrderException(String message, Throwable cause) {
        super(message, cause);
    }

    public static InvalidOrderException emptyCart() {
        return new InvalidOrderException("Le panier est vide. Impossible de créer une commande");
    }

    public static InvalidOrderException invalidStatus(String status) {
        return new InvalidOrderException("Statut de commande invalide: " + status);
    }

    public static InvalidOrderException cannotModifyStatus(String currentStatus) {
        return new InvalidOrderException("Impossible de modifier une commande avec le statut: " + currentStatus);
    }

    public static InvalidOrderException cannotCancelOrder(String currentStatus) {
        return new InvalidOrderException("Impossible d'annuler une commande avec le statut: " + currentStatus);
    }
}
