package com.reco.productrecommendation.security;

import org.jasypt.util.text.AES256TextEncryptor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class EncryptionService {

    private final AES256TextEncryptor textEncryptor;

    public EncryptionService(@Value("${jasypt.encryptor.password:mySecretKey}") String password) {
        this.textEncryptor = new AES256TextEncryptor();
        this.textEncryptor.setPassword(password);
    }

    public String encrypt(String plainText) {
        if (plainText == null || plainText.isBlank()) {
            return plainText;
        }
        return textEncryptor.encrypt(plainText);
    }

    public String decrypt(String encryptedText) {
        if (encryptedText == null || encryptedText.isBlank()) {
            return encryptedText;
        }
        try {
            return textEncryptor.decrypt(encryptedText);
        } catch (Exception e) {
            // If decryption fails, return the original text (for backward compatibility)
            return encryptedText;
        }
    }
}
