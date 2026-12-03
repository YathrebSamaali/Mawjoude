package com.reco.productrecommendation.modules.event.dto;

import com.reco.productrecommendation.common.enums.EventType;
import jakarta.validation.constraints.NotNull;

public record EventRequestDTO(
        Long userId,
        Long productId,
        @NotNull EventType eventType,
        String sessionId,
        String query,
        Integer dwellTime,
        String deviceType,
        String source,
        String metadata
) {
    public boolean requiresProduct() {
        return eventType != null
                && eventType != EventType.SEARCH
                && eventType != EventType.CLEAR_CART;
    }
}
