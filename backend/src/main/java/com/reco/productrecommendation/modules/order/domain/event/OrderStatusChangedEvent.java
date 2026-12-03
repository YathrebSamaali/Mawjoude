package com.reco.productrecommendation.modules.order.domain.event;

import com.reco.productrecommendation.common.enums.OrderStatus;
import java.time.LocalDateTime;

public class OrderStatusChangedEvent {
    private final Long orderId;
    private final OrderStatus previousStatus;
    private final OrderStatus newStatus;
    private final LocalDateTime changedAt;

    public OrderStatusChangedEvent(Long orderId, OrderStatus previousStatus, OrderStatus newStatus, LocalDateTime changedAt) {
        this.orderId = orderId;
        this.previousStatus = previousStatus;
        this.newStatus = newStatus;
        this.changedAt = changedAt;
    }

    public Long getOrderId() { return orderId; }
    public OrderStatus getPreviousStatus() { return previousStatus; }
    public OrderStatus getNewStatus() { return newStatus; }
    public LocalDateTime getChangedAt() { return changedAt; }
}
