package com.reco.productrecommendation.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final String fromEmail;

    public EmailService(
            JavaMailSender mailSender,
            @Value("${spring.mail.from:noreply@mawjoud.com}") String fromEmail) {
        this.mailSender = mailSender;
        this.fromEmail = fromEmail;
    }

    public void sendPasswordResetCode(String toEmail, String code, String name) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Code de réinitialisation de mot de passe - Mawjoud");
            
            String emailBody = buildPasswordResetEmailBody(name, code);
            message.setText(emailBody);
            
            mailSender.send(message);
            log.info("Password reset code sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send password reset email to: {}", toEmail, e);
            throw new RuntimeException("Erreur lors de l'envoi de l'email de réinitialisation", e);
        }
    }

    private String buildPasswordResetEmailBody(String name, String code) {
        return "Bonjour " + (name != null ? name : "cher utilisateur") + ",\n\n" +
               "Vous avez demandé la réinitialisation de votre mot de passe sur Mawjoud.\n\n" +
               "Voici votre code de vérification : " + code + "\n\n" +
               "Ce code est valide pendant 15 minutes.\n\n" +
               "Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.\n\n" +
               "Cordialement,\n" +
               "L'équipe Mawjoud";
    }
}
