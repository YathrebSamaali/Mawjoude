package com.reco.productrecommendation.modules.offer.dto;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

class OfferDTOJsonTest {

    @Test
    void shouldDeserializeUtcIsoDateStringsIntoLocalDateTime() throws Exception {
        ObjectMapper objectMapper = new ObjectMapper().findAndRegisterModules();

        String json = """
                {
                  "productId": 1,
                  "discountPercent": 10,
                  "description": "Test",
                  "startDate": "2026-07-11T15:00:00.000Z",
                  "endDate": "2026-07-12T15:00:00.000Z",
                  "active": true
                }
                """;

        OfferDTO offerDTO = objectMapper.readValue(json, OfferDTO.class);

        assertThat(offerDTO.getStartDate()).isEqualTo(LocalDateTime.of(2026, 7, 11, 15, 0));
        assertThat(offerDTO.getEndDate()).isEqualTo(LocalDateTime.of(2026, 7, 12, 15, 0));
    }
}
