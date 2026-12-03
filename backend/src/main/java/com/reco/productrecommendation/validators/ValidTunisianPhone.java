package com.reco.productrecommendation.validators;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.Retention;
import java.lang.annotation.Target;

import static java.lang.annotation.ElementType.FIELD;
import static java.lang.annotation.ElementType.PARAMETER;
import static java.lang.annotation.RetentionPolicy.RUNTIME;

@Documented
@Constraint(validatedBy = TunisianPhoneValidator.class)
@Target({FIELD, PARAMETER})
@Retention(RUNTIME)
public @interface ValidTunisianPhone {
    String message() default "Le numéro de téléphone doit être un numéro tunisien valide";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
