package com.reco.productrecommendation.modules.user.exception;

public class UserNotFoundException extends RuntimeException {
    
    public UserNotFoundException(Long id) {
        super("Utilisateur non trouvé avec l'ID: " + id);
    }

    public UserNotFoundException(String email) {
        super("Utilisateur non trouvé avec l'email: " + email);
    }
}