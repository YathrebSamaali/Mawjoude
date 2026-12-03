package com.reco.productrecommendation.modules.auth.dto;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertTrue;

class RegisterRequestDTOTest {

    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void shouldAllowBlankPhoneNumberDuringRegistration() {
        RegisterRequestDTO request = new RegisterRequestDTO(
            "Test User",
            "testuser@example.com",
            "secret123",
            "",
            "Tunis"
        );

        Set<ConstraintViolation<RegisterRequestDTO>> violations = validator.validate(request);

        assertTrue(violations.isEmpty(), "Blank phone number should be accepted");
    }

    @Test
    void shouldAcceptTunisianPhoneNumberWithCountryCode() {
        RegisterRequestDTO request = new RegisterRequestDTO(
            "Test User",
            "testuser@example.com",
            "secret123",
            "+216 20 123 456",
            "Tunis"
        );

        Set<ConstraintViolation<RegisterRequestDTO>> violations = validator.validate(request);

        assertTrue(violations.isEmpty(), "Phone number with +216 prefix should be accepted");
    }

    @Test
    void shouldRejectInvalidPhoneNumberFormats() {
        RegisterRequestDTO request = new RegisterRequestDTO(
            "Test User",
            "testuser@example.com",
            "secret123",
            "1234",
            "Tunis"
        );

        Set<ConstraintViolation<RegisterRequestDTO>> violations = validator.validate(request);

        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("phoneNumber")),
            "Invalid phone number should raise a violation on the phoneNumber field");
    }
}

