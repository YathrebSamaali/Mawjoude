package com.reco.productrecommendation.modules.order.service;

import com.reco.productrecommendation.common.enums.OrderStatus;
import com.reco.productrecommendation.config.ShippingConfig;
import com.reco.productrecommendation.modules.cart.repository.CartItemRepository;
import com.reco.productrecommendation.modules.commission.service.CommissionService;
import com.reco.productrecommendation.modules.coupon.service.CouponService;
import com.reco.productrecommendation.modules.order.domain.event.OrderStatusChangedEvent;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.mapper.OrderMapper;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.order.repository.SellerOrderRepository;
import com.reco.productrecommendation.modules.pricing.service.PriceCalculationService;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.stock.StockReservationService;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServicePurchaseActivityTest {
    @Mock private OrderRepository orderRepository;
    @Mock private CartItemRepository cartItemRepository;
    @Mock private UserRepositoryPort userRepository;
    @Mock private ProductRepository productRepository;
    @Mock private OrderMapper orderMapper;
    @Mock private ShippingConfig shippingConfig;
    @Mock private CouponService couponService;
    @Mock private CommissionService commissionService;
    @Mock private PriceCalculationService priceCalculationService;
    @Mock private StockReservationService stockReservationService;
    @Mock private SellerOrderRepository sellerOrderRepository;
    @Mock private ApplicationEventPublisher eventPublisher;
    @InjectMocks private OrderService orderService;

    @Test
    void publishesOnlyTheFirstTransitionToDelivered() {
        Order order = new Order();
        order.setId(91L);
        order.setStatus(OrderStatus.SHIPPED);
        when(orderRepository.findById(91L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        orderService.updateOrderStatus(91L, "DELIVERED");
        orderService.updateOrderStatus(91L, "DELIVERED");

        ArgumentCaptor<OrderStatusChangedEvent> eventCaptor = ArgumentCaptor.forClass(OrderStatusChangedEvent.class);
        verify(eventPublisher).publishEvent(eventCaptor.capture());
        assertThat(eventCaptor.getValue().getPreviousStatus()).isEqualTo(OrderStatus.SHIPPED);
        assertThat(eventCaptor.getValue().getNewStatus()).isEqualTo(OrderStatus.DELIVERED);
        verifyNoMoreInteractions(eventPublisher);
    }
}