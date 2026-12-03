package com.reco.productrecommendation.modules.activity.listener;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.reco.productrecommendation.common.enums.OrderStatus;
import com.reco.productrecommendation.modules.activity.repository.UserActivityRepository;
import com.reco.productrecommendation.modules.order.domain.event.OrderStatusChangedEvent;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.entity.OrderItem;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.util.HashMap;
import java.util.Map;

@Component
public class DeliveredOrderActivityListener {
    private static final Logger LOGGER = LoggerFactory.getLogger(DeliveredOrderActivityListener.class);

    private final OrderRepository orderRepository;
    private final UserActivityRepository userActivityRepository;
    private final ObjectMapper objectMapper;

    public DeliveredOrderActivityListener(
            OrderRepository orderRepository,
            UserActivityRepository userActivityRepository,
            ObjectMapper objectMapper) {
        this.orderRepository = orderRepository;
        this.userActivityRepository = userActivityRepository;
        this.objectMapper = objectMapper;
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onOrderStatusChanged(OrderStatusChangedEvent event) {
        if (event.getNewStatus() != OrderStatus.DELIVERED || event.getPreviousStatus() == OrderStatus.DELIVERED) {
            return;
        }

        try {
            Order order = orderRepository.findWithItemsById(event.getOrderId()).orElse(null);
            if (order == null || order.getUser() == null) {
                return;
            }

            for (OrderItem item : order.getItems()) {
                Map<String, Object> metadata = new HashMap<>();
                metadata.put("source", "delivered_order");
                metadata.put("orderId", order.getId());
                metadata.put("orderItemId", item.getId());
                metadata.put("transactionReference", order.getTransactionReference());

                userActivityRepository.insertDeliveredPurchase(
                        order.getUser().getId(),
                        item.getProduct().getId(),
                        event.getChangedAt(),
                        objectMapper.writeValueAsString(metadata));
            }
        } catch (JsonProcessingException | RuntimeException exception) {
            LOGGER.error("Failed to record delivered order activity: orderId={}", event.getOrderId(), exception);
        }
    }
}