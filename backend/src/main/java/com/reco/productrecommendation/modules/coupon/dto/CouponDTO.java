package com.reco.productrecommendation.modules.coupon.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "DTO de coupon de réduction")
public class CouponDTO {
    @Schema(description = "ID du coupon", example = "1")
    private Long id;
    @Schema(description = "Code du coupon", example = "PROMO20")
    private String code;
    @Schema(description = "Type de coupon (PERCENTAGE/FIXE)", example = "PERCENTAGE")
    private String type;
    @Schema(description = "Valeur de la réduction", example = "20.00")
    private BigDecimal value;
    @Schema(description = "Montant minimum de commande", example = "50.00")
    private BigDecimal minOrder;
    @Schema(description = "Réduction maximale", example = "100.00")
    private BigDecimal maxDiscount;
    @Schema(description = "Limite d'utilisation", example = "100")
    private Integer usageLimit;
    @Schema(description = "Nombre d'utilisations", example = "45")
    private Integer usedCount;
    @Schema(description = "Utilisations restantes", example = "55")
    private Integer remainingUses;
    
    @Schema(description = "Date de début de validité")
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @com.fasterxml.jackson.databind.annotation.JsonDeserialize(using = com.reco.productrecommendation.modules.coupon.dto.FlexibleLocalDateTimeDeserializer.class)
    private LocalDateTime startDate;
    @Schema(description = "Date de fin de validité")
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @com.fasterxml.jackson.databind.annotation.JsonDeserialize(using = com.reco.productrecommendation.modules.coupon.dto.FlexibleLocalDateTimeDeserializer.class)
    private LocalDateTime endDate;
    @Schema(description = "Description du coupon", example = "20% de réduction sur tous les produits")
    private String description;
    @Schema(description = "Produits applicables (IDs séparés par virgule)", example = "1,2,3")
    private String applicableProducts;
    @Schema(description = "Catégories applicables (IDs séparés par virgule)", example = "10,20")
    private String applicableCategories;
    @Schema(description = "Statut d'activation", example = "true")
    private boolean active;
    @Schema(description = "ID du vendeur propriétaire", example = "5")
    private Long vendorId;
    @Schema(description = "Date de création")
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime createdAt;
    @Schema(description = "Date de mise à jour")
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime updatedAt;

    public CouponDTO() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public BigDecimal getValue() { return value; }
    public void setValue(BigDecimal value) { this.value = value; }

    public BigDecimal getMinOrder() { return minOrder; }
    public void setMinOrder(BigDecimal minOrder) { this.minOrder = minOrder; }

    public BigDecimal getMaxDiscount() { return maxDiscount; }
    public void setMaxDiscount(BigDecimal maxDiscount) { this.maxDiscount = maxDiscount; }

    public Integer getUsageLimit() { return usageLimit; }
    public void setUsageLimit(Integer usageLimit) { this.usageLimit = usageLimit; }

    public Integer getUsedCount() { return usedCount; }
    public void setUsedCount(Integer usedCount) { this.usedCount = usedCount; }

    public Integer getRemainingUses() { 
        if (usageLimit == null) return null;
        if (usedCount == null) return usageLimit;
        return Math.max(0, usageLimit - usedCount);
    }
    public void setRemainingUses(Integer remainingUses) { this.remainingUses = remainingUses; }

    public LocalDateTime getStartDate() { return startDate; }
    public void setStartDate(LocalDateTime startDate) { this.startDate = startDate; }

    public LocalDateTime getEndDate() { return endDate; }
    public void setEndDate(LocalDateTime endDate) { this.endDate = endDate; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getApplicableProducts() { return applicableProducts; }
    public void setApplicableProducts(String applicableProducts) { this.applicableProducts = applicableProducts; }

    public String getApplicableCategories() { return applicableCategories; }
    public void setApplicableCategories(String applicableCategories) { this.applicableCategories = applicableCategories; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public Long getVendorId() { return vendorId; }
    public void setVendorId(Long vendorId) { this.vendorId = vendorId; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
