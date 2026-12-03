package com.reco.productrecommendation.exceptions;

/**
 * Exception levée lors de validation d'entrées utilisateur échouée
 */
public class ValidationException extends BaseException {

    private final String fieldName;

    public ValidationException(String message) {
        super(message, "VALIDATION_ERROR", 400);
        this.fieldName = "unknown";
    }

    public ValidationException(String fieldName, String message) {
        super(message, "VALIDATION_ERROR", 400);
        this.fieldName = fieldName;
    }

    public ValidationException(String fieldName, String message, String errorCode) {
        super(message, errorCode, 400);
        this.fieldName = fieldName;
    }

    public String getFieldName() {
        return fieldName;
    }
}
