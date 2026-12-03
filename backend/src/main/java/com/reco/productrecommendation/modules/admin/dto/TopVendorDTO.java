package com.reco.productrecommendation.modules.admin.dto;

import com.reco.productrecommendation.common.enums.VendorStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

@Schema(description = "DTO pour les top vendeurs")
public record TopVendorDTO(
    @Schema(description = "ID du vendeur")
    Long id,
    @Schema(description = "Nom de l'entreprise")
    String businessName,
    @Schema(description = "Email du vendeur")
    String email,
    @Schema(description = "Revenu total", example = "50000.00")
    BigDecimal totalRevenue,
    @Schema(description = "Nombre total de ventes", example = "150")
    Integer totalSales,
    @Schema(description = "Statut du vendeur")
    VendorStatus status
) {}
