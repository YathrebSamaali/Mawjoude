package com.reco.productrecommendation.modules.commission.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class VendorCommissionDTO {
    private Long vendorId;
    private String vendorName;
    private BigDecimal grossRevenue;
    private BigDecimal totalCommission;
    private BigDecimal netRevenue;
    private Long orderCount;
    private BigDecimal commissionRate;
    private LocalDateTime lastSaleDate;

    public VendorCommissionDTO() {}

    public VendorCommissionDTO(Long vendorId, String vendorName, BigDecimal grossRevenue, 
                               BigDecimal totalCommission, BigDecimal netRevenue, 
                               Long orderCount, BigDecimal commissionRate, LocalDateTime lastSaleDate) {
        this.vendorId = vendorId;
        this.vendorName = vendorName;
        this.grossRevenue = grossRevenue;
        this.totalCommission = totalCommission;
        this.netRevenue = netRevenue;
        this.orderCount = orderCount;
        this.commissionRate = commissionRate;
        this.lastSaleDate = lastSaleDate;
    }

    public Long getVendorId() { return vendorId; }
    public void setVendorId(Long vendorId) { this.vendorId = vendorId; }

    public String getVendorName() { return vendorName; }
    public void setVendorName(String vendorName) { this.vendorName = vendorName; }

    public BigDecimal getGrossRevenue() { return grossRevenue; }
    public void setGrossRevenue(BigDecimal grossRevenue) { this.grossRevenue = grossRevenue; }

    public BigDecimal getTotalCommission() { return totalCommission; }
    public void setTotalCommission(BigDecimal totalCommission) { this.totalCommission = totalCommission; }

    public BigDecimal getNetRevenue() { return netRevenue; }
    public void setNetRevenue(BigDecimal netRevenue) { this.netRevenue = netRevenue; }

    public Long getOrderCount() { return orderCount; }
    public void setOrderCount(Long orderCount) { this.orderCount = orderCount; }

    public BigDecimal getCommissionRate() { return commissionRate; }
    public void setCommissionRate(BigDecimal commissionRate) { this.commissionRate = commissionRate; }

    public LocalDateTime getLastSaleDate() { return lastSaleDate; }
    public void setLastSaleDate(LocalDateTime lastSaleDate) { this.lastSaleDate = lastSaleDate; }
}
