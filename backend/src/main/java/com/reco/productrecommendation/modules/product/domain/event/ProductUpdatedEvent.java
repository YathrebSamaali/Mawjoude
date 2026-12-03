package com.reco.productrecommendation.modules.product.domain.event;

import java.time.LocalDateTime;

/**
 * Event: Product updated
 * Notifies admin when a vendor updates a product
 */
public class ProductUpdatedEvent {
    private final Long productId;
    private final Long vendorId;
    private final String productName;
    private final LocalDateTime updatedAt;

    public ProductUpdatedEvent(Long productId, Long vendorId, String productName, LocalDateTime updatedAt) {
        this.productId = productId;
        this.vendorId = vendorId;
        this.productName = productName;
        this.updatedAt = updatedAt;
    }

    public Long getProductId() { return productId; }
    public Long getVendorId() { return vendorId; }
    public String getProductName() { return productName; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
