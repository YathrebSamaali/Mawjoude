package com.reco.productrecommendation.modules.category.exception;

public class CategoryNotFoundException extends RuntimeException {
    public CategoryNotFoundException(String message) {
        super(message);
    }

    public CategoryNotFoundException(String message, Throwable cause) {
        super(message, cause);
    }

    public static CategoryNotFoundException byId(Long id) {
        return new CategoryNotFoundException("Catégorie non trouvée avec l'ID: " + id);
    }

    public static CategoryNotFoundException bySlug(String slug) {
        return new CategoryNotFoundException("Catégorie non trouvée avec le slug: " + slug);
    }
}
