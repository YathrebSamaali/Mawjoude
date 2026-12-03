package com.reco.productrecommendation.modules.admin.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record RecentOrderDTO(
    Long id,
    String orderNumber,
    String customerName,
    BigDecimal totalAmount,
    String status,
    LocalDateTime createdAt
) {}
