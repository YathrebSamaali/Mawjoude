package com.reco.productrecommendation.modules.coupon.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "coupons")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Coupon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String code;

    @Column(nullable = false, length = 20)
    private String type; // 'percentage' or 'fixed'

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal value;

    @Column(name = "min_order", precision = 10, scale = 2)
    private BigDecimal minOrder;

    @Column(name = "max_discount", precision = 10, scale = 2)
    private BigDecimal maxDiscount;

    @Column(name = "usage_limit")
    private Integer usageLimit;

    @Column(name = "used_count")
    private Integer usedCount = 0;

    @Column(name = "start_date")
    private LocalDateTime startDate;

    @Column(name = "end_date")
    private LocalDateTime endDate;

    @Column(nullable = false, length = 1000)
    private String description;

    @Column(name = "applicable_products", columnDefinition = "TEXT")
    private String applicableProducts; // JSON array of product IDs

    @Column(name = "applicable_categories", columnDefinition = "TEXT")
    private String applicableCategories; // JSON array of category IDs

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vendor_id")
    private Vendor vendor;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        this.active = true;
        this.usedCount = 0;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Coupon() {}

    public Coupon(String code, String type, BigDecimal value, BigDecimal minOrder, String description) {
        this.code = code.toUpperCase();
        this.type = type;
        this.value = value != null ? value.setScale(2, RoundingMode.HALF_UP) : null;
        this.minOrder = minOrder != null ? minOrder.setScale(2, RoundingMode.HALF_UP) : null;
        this.description = description;
    }

    public BigDecimal calculateDiscount(BigDecimal orderAmount) {
        if (orderAmount == null || !isValid()) {
            return BigDecimal.ZERO;
        }

        BigDecimal discount = BigDecimal.ZERO;

        if ("fixed".equalsIgnoreCase(type) && value != null) {
            discount = value.min(orderAmount);
            if (maxDiscount != null && maxDiscount.signum() > 0) {
                discount = discount.min(maxDiscount);
            }
        } else if ("percentage".equalsIgnoreCase(type) && value != null) {
            discount = orderAmount.multiply(value).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
            if (maxDiscount != null && maxDiscount.signum() > 0) {
                discount = discount.min(maxDiscount);
            }
        }

        return discount.setScale(2, RoundingMode.HALF_UP);
    }

    public boolean isValid() {
        LocalDateTime now = LocalDateTime.now();
        
        if (!active) return false;
        
        if (usageLimit != null && usedCount != null && usedCount >= usageLimit) {
            return false;
        }
        
        if (startDate != null && now.isBefore(startDate)) {
            return false;
        }
        
        if (endDate != null && now.isAfter(endDate)) {
            return false;
        }
        
        return true;
    }

    public boolean isValidForOrder(BigDecimal orderAmount) {
        if (!isValid()) return false;
        
        if (minOrder != null && minOrder.signum() > 0) {
            if (orderAmount == null || orderAmount.compareTo(minOrder) < 0) {
                return false;
            }
        }
        
        return true;
    }

    public void incrementUsage() {
        if (usedCount == null) {
            usedCount = 1;
        } else {
            usedCount++;
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code != null ? code.toUpperCase() : null; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public BigDecimal getValue() { return value; }
    public void setValue(BigDecimal value) { this.value = value != null ? value.setScale(2, RoundingMode.HALF_UP) : null; }

    public BigDecimal getMinOrder() { return minOrder; }
    public void setMinOrder(BigDecimal minOrder) { this.minOrder = minOrder != null ? minOrder.setScale(2, RoundingMode.HALF_UP) : null; }

    public BigDecimal getMaxDiscount() { return maxDiscount; }
    public void setMaxDiscount(BigDecimal maxDiscount) { this.maxDiscount = maxDiscount != null ? maxDiscount.setScale(2, RoundingMode.HALF_UP) : null; }

    public Integer getUsageLimit() { return usageLimit; }
    public void setUsageLimit(Integer usageLimit) { this.usageLimit = usageLimit; }

    public Integer getUsedCount() { return usedCount; }
    public void setUsedCount(Integer usedCount) { this.usedCount = usedCount; }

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

    public Vendor getVendor() { return vendor; }
    public void setVendor(Vendor vendor) { this.vendor = vendor; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Coupon coupon = (Coupon) o;
        return Objects.equals(id, coupon.id) && Objects.equals(code, coupon.code);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id, code);
    }

    @Override
    public String toString() {
        return "Coupon{" +
                "id=" + id +
                ", code='" + code + '\'' +
                ", type='" + type + '\'' +
                ", value=" + value +
                ", active=" + active +
                ", usedCount=" + usedCount +
                ", usageLimit=" + usageLimit +
                '}';
    }
}
