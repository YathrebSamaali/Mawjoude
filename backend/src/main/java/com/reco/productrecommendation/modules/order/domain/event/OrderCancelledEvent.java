package com.reco.productrecommendation.modules.order.domain.event;

import java.time.LocalDateTime;

public class OrderCancelledEvent {
    private final Long orderId;
    private final String cancellationReason;
    private final LocalDateTime cancelledAt;

    public OrderCancelledEvent(Long orderId, String cancellationReason, LocalDateTime cancelledAt) {
        this.orderId = orderId;
        this.cancellationReason = cancellationReason;
        this.cancelledAt = cancelledAt;
    }

    public Long getOrderId() { return orderId; }
    public String getCancellationReason() { return cancellationReason; }
    public LocalDateTime getCancelledAt() { return cancelledAt; }
}
