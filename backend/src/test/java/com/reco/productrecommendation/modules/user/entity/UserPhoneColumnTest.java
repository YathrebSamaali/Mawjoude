package com.reco.productrecommendation.modules.user.entity;

import jakarta.persistence.Column;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Field;

import static org.junit.jupiter.api.Assertions.assertTrue;

class UserPhoneColumnTest {

    @Test
    void phoneNumberColumnShouldAllowEncryptedValues() throws NoSuchFieldException {
        Field phoneField = User.class.getDeclaredField("phoneNumber");
        Column column = phoneField.getAnnotation(Column.class);

        assertTrue(column != null, "The phoneNumber field should have a JPA Column annotation");
        assertTrue(column.length() >= 255,
            "The phoneNumber column must be wide enough for encrypted Tunisian phone numbers, expected at least 255 but was " + column.length());
    }
}
