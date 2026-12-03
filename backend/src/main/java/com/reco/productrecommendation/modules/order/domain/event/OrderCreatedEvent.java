package com.reco.productrecommendation.modules.order.domain.event;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Événement de domaine : Commande créée
 * Permet aux autres modules de réagir (notification, analytics, inventory, etc.)
 */
public class OrderCreatedEvent {
    private final Long orderId;
    private final Long userId;
    private final int itemCount;
    private final BigDecimal orderTotal;
    private final LocalDateTime createdAt;

    public OrderCreatedEvent(Long orderId, Long userId, int itemCount, BigDecimal orderTotal, LocalDateTime createdAt) {
        this.orderId = orderId;
        this.userId = userId;
        this.itemCount = itemCount;
        this.orderTotal = orderTotal;
        this.createdAt = createdAt;
    }

    public Long getOrderId() { return orderId; }
    public Long getUserId() { return userId; }
    public int getItemCount() { return itemCount; }
    public BigDecimal getOrderTotal() { return orderTotal; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
