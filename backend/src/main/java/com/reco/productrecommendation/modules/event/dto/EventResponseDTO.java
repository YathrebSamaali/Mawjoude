package com.reco.productrecommendation.modules.event.dto;

import com.reco.productrecommendation.common.enums.EventType;

import java.time.LocalDateTime;

public record EventResponseDTO(
        Long id,
        EventType eventType,
        Long userId,
        Long productId,
        String sessionId,
        String query,
        Integer dwellTime,
        String deviceType,
        String source,
        String metadata,
        LocalDateTime createdAt
) {}
