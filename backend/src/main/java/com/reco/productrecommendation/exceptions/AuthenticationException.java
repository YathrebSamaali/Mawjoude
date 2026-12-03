package com.reco.productrecommendation.exceptions;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Exception levée lors d'erreurs d'authentification
 */
@Schema(description = "Erreur d'authentification")
public class AuthenticationException extends BaseException {

    public AuthenticationException(String message) {
        super(message, "AUTHENTICATION_ERROR", 401);
    }

    public AuthenticationException(String message, String errorCode) {
        super(message, errorCode, 401);
    }

    public AuthenticationException(String message, String errorCode, int statusCode) {
        super(message, errorCode, statusCode);
    }
}
