package com.reco.productrecommendation.modules.user.exception;

public class InvalidPasswordException extends RuntimeException {
    
    public InvalidPasswordException() {
        super("Le mot de passe actuel est incorrect");
    }
}