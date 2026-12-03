package com.reco.productrecommendation.modules.offer.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.reco.productrecommendation.modules.product.entity.Product;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "offers")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Offer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    @JsonIgnore
    private Product product;

    @Column(nullable = false)
    private BigDecimal discountPercent;

    @Column(name = "discount_amount", precision = 10, scale = 2)
    private BigDecimal discountAmount;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private LocalDateTime startDate;

    @Column(nullable = false)
    private LocalDateTime endDate;

    @Column(name = "is_active", nullable = false)
    private boolean active;

    public Offer() {}

    public Offer(Product product, BigDecimal discountPercent, LocalDateTime startDate, LocalDateTime endDate, boolean active) {
        this.product = product;
        this.discountPercent = discountPercent != null ? discountPercent.setScale(2, RoundingMode.HALF_UP) : null;
        this.startDate = startDate;
        this.endDate = endDate;
        this.active = active;
    }

    public BigDecimal calculateDiscountedPrice(BigDecimal price) {
        if (price == null) {
            return null;
        }

        if (discountAmount != null && discountAmount.signum() > 0) {
            return price.subtract(discountAmount).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
        }

        if (discountPercent != null && discountPercent.signum() > 0) {
            BigDecimal discount = price.multiply(discountPercent).divide(new BigDecimal(100), 2, RoundingMode.HALF_UP);
            return price.subtract(discount).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
        }

        return price.setScale(2, RoundingMode.HALF_UP);
    }

    public boolean isValid() {
        LocalDateTime now = LocalDateTime.now();
        return active && now.isAfter(startDate) && now.isBefore(endDate);
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    @JsonIgnore
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public BigDecimal getDiscountPercent() { return discountPercent; }
    public void setDiscountPercent(BigDecimal discountPercent) {
        this.discountPercent = discountPercent != null ? discountPercent.setScale(2, RoundingMode.HALF_UP) : null;
    }

    public LocalDateTime getStartDate() { return startDate; }
    public void setStartDate(LocalDateTime startDate) { this.startDate = startDate; }
    public LocalDateTime getEndDate() { return endDate; }
    public void setEndDate(LocalDateTime endDate) { this.endDate = endDate; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Offer offer = (Offer) o;
        return Objects.equals(id, offer.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "Offer{id=" + id + ", discountPercent=" + discountPercent + ", startDate=" + startDate + ", endDate=" + endDate + ", active=" + active + "}";
    }

    public BigDecimal getDiscountAmount() {
        return discountAmount;
    }

    public void setDiscountAmount(BigDecimal discountAmount) {
        this.discountAmount = discountAmount != null ? discountAmount.setScale(2, RoundingMode.HALF_UP) : null;
    }

    public Float getDiscountPercentage() {
        return discountPercent != null ? discountPercent.floatValue() : null;
    }

    public void setDiscountPercentage(Float discountPercentage) {
        if (discountPercentage == null) {
            this.discountPercent = null;
        } else {
            this.discountPercent = BigDecimal.valueOf(discountPercentage).setScale(2, RoundingMode.HALF_UP);
        }
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}