package com.reco.productrecommendation.exceptions;

public class ResourceNotFoundException extends BaseException {
    public ResourceNotFoundException(String message) {
        super(message, "RESOURCE_NOT_FOUND", 404);
    }

    public ResourceNotFoundException(String resourceName, String fieldName, Object fieldValue) {
        super(String.format("%s non trouvé avec %s = %s", resourceName, fieldName, fieldValue), "RESOURCE_NOT_FOUND", 404);
    }
}
