package com.reco.productrecommendation.modules.activity.listener;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.reco.productrecommendation.common.enums.OrderStatus;
import com.reco.productrecommendation.modules.activity.repository.UserActivityRepository;
import com.reco.productrecommendation.modules.order.domain.event.OrderStatusChangedEvent;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.entity.OrderItem;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.user.entity.User;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DeliveredOrderActivityListenerTest {
    @Mock
    private OrderRepository orderRepository;

    @Mock
    private UserActivityRepository userActivityRepository;

    @Mock
    private ObjectMapper objectMapper;

    @InjectMocks
    private DeliveredOrderActivityListener listener;

    @Test
    void recordsOnePurchaseActivityForEachOrderItemAfterDelivery() throws Exception {
        LocalDateTime deliveredAt = LocalDateTime.of(2026, 10, 8, 10, 30);
        User user = new User();
        user.setId(12L);
        Product firstProduct = new Product();
        firstProduct.setId(41L);
        Product secondProduct = new Product();
        secondProduct.setId(42L);
        Order order = new Order();
        order.setId(99L);
        order.setUser(user);
        order.setTransactionReference("ORDER-99");
        OrderItem firstItem = new OrderItem(order, firstProduct, 1, BigDecimal.TEN);
        firstItem.setId(101L);
        OrderItem secondItem = new OrderItem(order, secondProduct, 2, BigDecimal.ONE);
        secondItem.setId(102L);
        order.setItems(List.of(firstItem, secondItem));
        when(orderRepository.findWithItemsById(99L)).thenReturn(Optional.of(order));
        when(objectMapper.writeValueAsString(org.mockito.ArgumentMatchers.anyMap())).thenReturn("{}");

        listener.onOrderStatusChanged(new OrderStatusChangedEvent(
                99L, OrderStatus.SHIPPED, OrderStatus.DELIVERED, deliveredAt));

        verify(userActivityRepository).insertDeliveredPurchase(12L, 41L, deliveredAt, "{}");
        verify(userActivityRepository).insertDeliveredPurchase(12L, 42L, deliveredAt, "{}");
    }

    @Test
    void ignoresTransitionsThatAreNotNewDeliveries() {
        listener.onOrderStatusChanged(new OrderStatusChangedEvent(
                99L, OrderStatus.PENDING, OrderStatus.SHIPPED, LocalDateTime.now()));

        verify(orderRepository, never()).findWithItemsById(99L);
        verify(userActivityRepository, never()).insertDeliveredPurchase(
                eq(12L), eq(41L), org.mockito.ArgumentMatchers.any(), anyString());
    }
}