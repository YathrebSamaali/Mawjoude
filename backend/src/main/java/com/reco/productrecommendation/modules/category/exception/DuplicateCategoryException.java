package com.reco.productrecommendation.modules.category.exception;

public class DuplicateCategoryException extends RuntimeException {
    public DuplicateCategoryException(String message) {
        super(message);
    }

    public DuplicateCategoryException(String message, Throwable cause) {
        super(message, cause);
    }

    public static DuplicateCategoryException bySlug(String slug) {
        return new DuplicateCategoryException("Une catégorie avec le slug '" + slug + "' existe déjà");
    }

    public static DuplicateCategoryException byName(String name) {
        return new DuplicateCategoryException("Une catégorie avec le nom '" + name + "' existe déjà");
    }
}
