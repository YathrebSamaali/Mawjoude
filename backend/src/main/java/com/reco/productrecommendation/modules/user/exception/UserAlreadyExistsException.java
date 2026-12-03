package com.reco.productrecommendation.modules.user.exception;

public class UserAlreadyExistsException extends RuntimeException {
    
    public UserAlreadyExistsException(String email) {
        super("Un utilisateur existe déjà avec l'email: " + email);
    }
}