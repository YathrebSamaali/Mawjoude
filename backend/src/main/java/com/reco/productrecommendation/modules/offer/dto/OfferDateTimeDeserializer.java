package com.reco.productrecommendation.modules.offer.dto;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;

import java.io.IOException;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

public class OfferDateTimeDeserializer extends JsonDeserializer<LocalDateTime> {

    private static final DateTimeFormatter DEFAULT_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss");

    @Override
    public LocalDateTime deserialize(JsonParser parser, DeserializationContext context) throws IOException {
        String value = parser.getValueAsString();
        if (value == null || value.isBlank()) {
            return null;
        }

        String trimmed = value.trim();
        if (trimmed.endsWith("Z")) {
            return OffsetDateTime.parse(trimmed).toLocalDateTime();
        }

        try {
            return LocalDateTime.parse(trimmed, DEFAULT_FORMATTER);
        } catch (DateTimeParseException ex) {
            try {
                return LocalDateTime.parse(trimmed);
            } catch (DateTimeParseException ignored) {
                return OffsetDateTime.parse(trimmed).toLocalDateTime();
            }
        }
    }
}
