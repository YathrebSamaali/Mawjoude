package com.reco.productrecommendation.modules.cart.domain.event;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Événement de domaine : Produit ajouté au panier
 * Permet aux autres modules de réagir (analytics, notifications, etc.)
 */
public class ProductAddedToCartEvent {
    private final Long cartItemId;
    private final Long userId;
    private final Long productId;
    private final String productName;
    private final int quantity;
    private final BigDecimal unitPrice;
    private final LocalDateTime addedAt;

    public ProductAddedToCartEvent(Long cartItemId, Long userId, Long productId, String productName, 
                                  int quantity, BigDecimal unitPrice, LocalDateTime addedAt) {
        this.cartItemId = cartItemId;
        this.userId = userId;
        this.productId = productId;
        this.productName = productName;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.addedAt = addedAt;
    }

    public Long getCartItemId() { return cartItemId; }
    public Long getUserId() { return userId; }
    public Long getProductId() { return productId; }
    public String getProductName() { return productName; }
    public int getQuantity() { return quantity; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public LocalDateTime getAddedAt() { return addedAt; }
}
