package com.reco.productrecommendation.modules.product.domain.event;

import java.time.LocalDateTime;

/**
 * Event: Product created
 * Notifies admin when a vendor creates a new product
 */
public class ProductCreatedEvent {
    private final Long productId;
    private final Long vendorId;
    private final String productName;
    private final LocalDateTime createdAt;

    public ProductCreatedEvent(Long productId, Long vendorId, String productName, LocalDateTime createdAt) {
        this.productId = productId;
        this.vendorId = vendorId;
        this.productName = productName;
        this.createdAt = createdAt;
    }

    public Long getProductId() { return productId; }
    public Long getVendorId() { return vendorId; }
    public String getProductName() { return productName; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
