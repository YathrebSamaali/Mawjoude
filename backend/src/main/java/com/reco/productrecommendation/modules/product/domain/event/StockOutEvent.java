package com.reco.productrecommendation.modules.product.domain.event;

import java.time.LocalDateTime;

/**
 * Événement de domaine : Rupture de stock
 * Notifie le vendeur lorsqu'un produit est en rupture de stock
 */
public class StockOutEvent {
    private final Long productId;
    private final Long vendorId;
    private final String productName;
    private final LocalDateTime triggeredAt;

    public StockOutEvent(Long productId, Long vendorId, String productName, LocalDateTime triggeredAt) {
        this.productId = productId;
        this.vendorId = vendorId;
        this.productName = productName;
        this.triggeredAt = triggeredAt;
    }

    public Long getProductId() { return productId; }
    public Long getVendorId() { return vendorId; }
    public String getProductName() { return productName; }
    public LocalDateTime getTriggeredAt() { return triggeredAt; }
}
