package com.reco.productrecommendation.modules.product.domain.event;

import java.time.LocalDateTime;

/**
 * Événement de domaine : Stock faible
 * Notifie le vendeur lorsque le stock d'un produit atteint le seuil minimum
 */
public class StockLowEvent {
    private final Long productId;
    private final Long vendorId;
    private final String productName;
    private final Integer currentStock;
    private final Integer minStock;
    private final LocalDateTime triggeredAt;

    public StockLowEvent(Long productId, Long vendorId, String productName, 
                         Integer currentStock, Integer minStock, LocalDateTime triggeredAt) {
        this.productId = productId;
        this.vendorId = vendorId;
        this.productName = productName;
        this.currentStock = currentStock;
        this.minStock = minStock;
        this.triggeredAt = triggeredAt;
    }

    public Long getProductId() { return productId; }
    public Long getVendorId() { return vendorId; }
    public String getProductName() { return productName; }
    public Integer getCurrentStock() { return currentStock; }
    public Integer getMinStock() { return minStock; }
    public LocalDateTime getTriggeredAt() { return triggeredAt; }
}
