package com.reco.productrecommendation.modules.order.application;

import com.reco.productrecommendation.common.enums.OrderStatus;
import com.reco.productrecommendation.modules.order.domain.event.OrderCancelledEvent;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.entity.OrderItem;
import com.reco.productrecommendation.modules.order.exception.InvalidOrderException;
import com.reco.productrecommendation.modules.order.exception.OrderNotFoundException;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@Transactional
public class CancelOrderUseCase {
    private final OrderRepository orderRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final ProductRepository productRepository;

    public CancelOrderUseCase(OrderRepository orderRepository, ApplicationEventPublisher eventPublisher, ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.eventPublisher = eventPublisher;
        this.productRepository = productRepository;
    }

    public Order execute(Long orderId, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> OrderNotFoundException.byId(orderId));

        if (order.getStatus() != OrderStatus.PENDING && order.getStatus() != OrderStatus.CONFIRMED) {
            throw InvalidOrderException.cannotCancelOrder(order.getStatus().name());
        }

        order.setStatus(OrderStatus.CANCELLED);
        order.setUpdatedAt(LocalDateTime.now());
        
        // Restore stock for all order items
        for (OrderItem orderItem : order.getItems()) {
            Product product = productRepository.findById(orderItem.getProduct().getId())
                    .orElse(null);
            if (product != null) {
                product.setStock(product.getStock() + orderItem.getQuantity());
                productRepository.save(product);
            }
        }
        
        Order saved = orderRepository.save(order);

        eventPublisher.publishEvent(new OrderCancelledEvent(
                saved.getId(),
                reason,
                saved.getUpdatedAt()
        ));

        return saved;
    }
}
