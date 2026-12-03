package com.reco.productrecommendation.modules.coupon.dto;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

class CouponDTOJsonTest {

    @Test
    void shouldDeserializeDatetimeLocalStringsWithoutSeconds() throws Exception {
        ObjectMapper objectMapper = new ObjectMapper().findAndRegisterModules();

        String json = """
                {
                  "code": "SAVE500TEST",
                  "type": "percentage",
                  "value": 10,
                  "minOrder": 50,
                  "maxDiscount": 20,
                  "usageLimit": 10,
                  "startDate": "2026-09-20T00:00",
                  "endDate": "2026-09-30T00:00",
                  "description": "Test coupon",
                  "active": true
                }
                """;

        CouponDTO dto = objectMapper.readValue(json, CouponDTO.class);

        assertThat(dto.getStartDate()).isEqualTo(LocalDateTime.of(2026, 9, 20, 0, 0));
        assertThat(dto.getEndDate()).isEqualTo(LocalDateTime.of(2026, 9, 30, 0, 0));
    }
}
