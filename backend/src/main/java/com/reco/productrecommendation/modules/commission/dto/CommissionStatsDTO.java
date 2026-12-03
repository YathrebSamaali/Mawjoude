package com.reco.productrecommendation.modules.commission.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CommissionStatsDTO {
    private BigDecimal totalRevenue;
    private BigDecimal totalCommission;
    private BigDecimal totalVendorPayments;
    private Long totalOrders;
    private Long totalVendors;
    private BigDecimal averageCommissionRate;
 private LocalDateTime lastUpdated;

    public CommissionStatsDTO() {}

    public CommissionStatsDTO(BigDecimal totalRevenue, BigDecimal totalCommission, 
                              BigDecimal totalVendorPayments, Long totalOrders, 
                              Long totalVendors, BigDecimal averageCommissionRate) {
        this.totalRevenue = totalRevenue;
        this.totalCommission = totalCommission;
        this.totalVendorPayments = totalVendorPayments;
        this.totalOrders = totalOrders;
        this.totalVendors = totalVendors;
        this.averageCommissionRate = averageCommissionRate;
        this.lastUpdated = LocalDateTime.now();
    }

    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }

    public BigDecimal getTotalCommission() { return totalCommission; }
    public void setTotalCommission(BigDecimal totalCommission) { this.totalCommission = totalCommission; }

    public BigDecimal getTotalVendorPayments() { return totalVendorPayments; }
    public void setTotalVendorPayments(BigDecimal totalVendorPayments) { this.totalVendorPayments = totalVendorPayments; }

    public Long getTotalOrders() { return totalOrders; }
    public void setTotalOrders(Long totalOrders) { this.totalOrders = totalOrders; }

    public Long getTotalVendors() { return totalVendors; }
    public void setTotalVendors(Long totalVendors) { this.totalVendors = totalVendors; }

    public BigDecimal getAverageCommissionRate() { return averageCommissionRate; }
    public void setAverageCommissionRate(BigDecimal averageCommissionRate) { this.averageCommissionRate = averageCommissionRate; }

    public LocalDateTime getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(LocalDateTime lastUpdated) { this.lastUpdated = lastUpdated; }
}
