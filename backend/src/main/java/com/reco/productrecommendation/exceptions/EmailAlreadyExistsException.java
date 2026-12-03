package com.reco.productrecommendation.exceptions;

/**
 * Exception levée quand un email est déjà enregistré
 */
public class EmailAlreadyExistsException extends BaseException {

    public EmailAlreadyExistsException(String email) {
        super("Un utilisateur avec l'email '" + email + "' existe déjà", "EMAIL_ALREADY_EXISTS", 400);
    }
}
