package com.reco.productrecommendation.modules.cart.domain.event;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Événement de domaine : Panier vidé/confirmé pour commande
 */
public class CartClearedEvent {
    private final Long userId;
    private final int itemCount;
    private final BigDecimal cartTotal;
    private final LocalDateTime clearedAt;

    public CartClearedEvent(Long userId, int itemCount, BigDecimal cartTotal, LocalDateTime clearedAt) {
        this.userId = userId;
        this.itemCount = itemCount;
        this.cartTotal = cartTotal;
        this.clearedAt = clearedAt;
    }

    public Long getUserId() { return userId; }
    public int getItemCount() { return itemCount; }
    public BigDecimal getCartTotal() { return cartTotal; }
    public LocalDateTime getClearedAt() { return clearedAt; }
}
