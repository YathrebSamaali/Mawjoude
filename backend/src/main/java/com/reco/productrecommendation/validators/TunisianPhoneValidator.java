package com.reco.productrecommendation.validators;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class TunisianPhoneValidator implements ConstraintValidator<ValidTunisianPhone, String> {

    // Tunisian phone pattern: accepts formats like +216 XX XXX XXX, XX XXX XXX, or XXXXXXXX
    // Where XX can be: 20-29, 40-49, 50-59, 70-79, 80-89, 90-99 (mobile)
    // Or 7X where X is 1-8 (landline)
    private static final String TUNISIAN_PHONE_PATTERN = 
        "^(\\+216\\s?)?((2[0-9]|4[0-9]|5[0-9]|7[0-8]|8[0-9]|9[0-9])\\s?\\d{3}\\s?\\d{3}|\\d{8})$";

    @Override
    public boolean isValid(String phone, ConstraintValidatorContext context) {
        if (phone == null || phone.isBlank()) {
            return false;
        }
        String normalized = phone.trim().replaceAll("\\s+", "");
        return normalized.matches(TUNISIAN_PHONE_PATTERN);
    }
}
