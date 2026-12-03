package com.reco.productrecommendation.modules.product.dto;

import com.reco.productrecommendation.modules.product.enums.BadgeType;

public record ProductBadgeDTO(
        BadgeType type,
        String label,
        String color
) {}