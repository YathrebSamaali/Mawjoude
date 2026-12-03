package com.reco.productrecommendation.modules.cart.domain.event;

import java.time.LocalDateTime;

/**
 * Événement de domaine : Produit retiré du panier
 */
public class ProductRemovedFromCartEvent {
    private final Long userId;
    private final Long productId;
    private final String productName;
    private final LocalDateTime removedAt;

    public ProductRemovedFromCartEvent(Long userId, Long productId, String productName, LocalDateTime removedAt) {
        this.userId = userId;
        this.productId = productId;
        this.productName = productName;
        this.removedAt = removedAt;
    }

    public Long getUserId() { return userId; }
    public Long getProductId() { return productId; }
    public String getProductName() { return productName; }
    public LocalDateTime getRemovedAt() { return removedAt; }
}
