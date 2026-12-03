package com.reco.productrecommendation.modules.auth.exception;

public class TokenExpiredException extends RuntimeException {
    
    public TokenExpiredException() {
        super("Le token a expiré ou est invalide");
    }
}