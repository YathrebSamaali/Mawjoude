package com.reco.productrecommendation.modules.admin.dto;

import com.reco.productrecommendation.common.enums.VendorStatus;
import java.time.LocalDateTime;

public record RecentVendorDTO(
    Long id,
    String businessName,
    String email,
    VendorStatus status,
    LocalDateTime createdAt
) {}
