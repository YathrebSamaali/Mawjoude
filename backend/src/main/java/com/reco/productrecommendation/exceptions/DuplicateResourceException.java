package com.reco.productrecommendation.exceptions;

public class DuplicateResourceException extends BaseException {

    public DuplicateResourceException(String resourceName, String fieldName, Object fieldValue) {
        super(String.format("%s existe déjà avec %s = %s", resourceName, fieldName, fieldValue), "DUPLICATE_RESOURCE", 409);
    }

    public DuplicateResourceException(String message) {
        super(message, "DUPLICATE_RESOURCE", 409);
    }

    public DuplicateResourceException(String message, String errorCode) {
        super(message, errorCode, 409);
    }
}
