package com.reco.productrecommendation.modules.auth.exception;

public class UserAlreadyExistsException extends RuntimeException {
    
    public UserAlreadyExistsException(String email) {
        super("Un compte existe déjà avec l'email: " + email);
    }
}