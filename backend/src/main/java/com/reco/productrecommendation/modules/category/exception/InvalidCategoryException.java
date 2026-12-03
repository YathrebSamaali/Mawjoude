package com.reco.productrecommendation.modules.category.exception;

public class InvalidCategoryException extends RuntimeException {
    public InvalidCategoryException(String message) {
        super(message);
    }

    public InvalidCategoryException(String message, Throwable cause) {
        super(message, cause);
    }

    public static InvalidCategoryException invalidSlug(String slug) {
        return new InvalidCategoryException("Slug invalide: " + slug + ". Le slug doit contenir uniquement des lettres, chiffres et tirets");
    }

    public static InvalidCategoryException emptyName() {
        return new InvalidCategoryException("Le nom de la catégorie ne peut pas être vide");
    }

    public static InvalidCategoryException emptySlug() {
        return new InvalidCategoryException("Le slug ne peut pas être vide");
    }

    public static InvalidCategoryException circularReference() {
        return new InvalidCategoryException("Impossible de créer une référence circulaire dans la hiérarchie des catégories");
    }
}
