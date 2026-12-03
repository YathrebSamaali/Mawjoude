package com.reco.productrecommendation.modules.commission.dto;

import java.math.BigDecimal;

public class CommissionConfigDTO {
    private Long id;
    private BigDecimal commissionRate;
    private String description;
    private Boolean isActive;

    public CommissionConfigDTO() {}

    public CommissionConfigDTO(Long id, BigDecimal commissionRate, String description, Boolean isActive) {
        this.id = id;
        this.commissionRate = commissionRate;
        this.description = description;
        this.isActive = isActive;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public BigDecimal getCommissionRate() { return commissionRate; }
    public void setCommissionRate(BigDecimal commissionRate) { this.commissionRate = commissionRate; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
