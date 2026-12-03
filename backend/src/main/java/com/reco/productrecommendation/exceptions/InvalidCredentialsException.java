package com.reco.productrecommendation.exceptions;

public class InvalidCredentialsException extends BaseException {

    public InvalidCredentialsException() {
        super("Identifiants invalides", "INVALID_CREDENTIALS", 401);
    }

    public InvalidCredentialsException(String message) {
        super(message, "INVALID_CREDENTIALS", 401);
    }
}
