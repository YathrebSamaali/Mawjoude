package com.reco.productrecommendation.modules.user.dto;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertTrue;

class UserRequestDTOValidationTest {

    private final Validator validator;

    UserRequestDTOValidationTest() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @Test
    void shouldAllowBlankPasswordForUpdateRequests() {
        UserRequestDTO request = new UserRequestDTO(
            "client@example.com",
            "",
            "Jean Dupont",
            "+33600000000",
            "12 rue de Paris",
            "Paris",
            "75001"
        );

        Set<ConstraintViolation<UserRequestDTO>> violations = validator.validate(request);

        assertTrue(violations.isEmpty(), () -> "Expected no validation errors, but got: " + violations);
    }
}
