package com.reco.productrecommendation.modules.order.application;

import com.reco.productrecommendation.common.enums.OrderStatus;
import com.reco.productrecommendation.modules.order.domain.event.OrderStatusChangedEvent;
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
public class UpdateOrderStatusUseCase {
    private final OrderRepository orderRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final ProductRepository productRepository;

    public UpdateOrderStatusUseCase(OrderRepository orderRepository, ApplicationEventPublisher eventPublisher, ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.eventPublisher = eventPublisher;
        this.productRepository = productRepository;
    }

    public Order execute(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> OrderNotFoundException.byId(orderId));

        OrderStatus previousStatus = order.getStatus();

        if (previousStatus == OrderStatus.DELIVERED) {
            throw InvalidOrderException.cannotModifyStatus(previousStatus.name());
        }

        if (!isValidTransition(previousStatus, newStatus)) {
            throw InvalidOrderException.invalidStatus(newStatus.name());
        }

        order.setStatus(newStatus);
        order.setUpdatedAt(LocalDateTime.now());
        
        // Restore stock when order is returned
        if (newStatus == OrderStatus.RETURNED) {
            for (OrderItem orderItem : order.getItems()) {
                Product product = productRepository.findById(orderItem.getProduct().getId())
                        .orElse(null);
                if (product != null) {
                    product.setStock(product.getStock() + orderItem.getQuantity());
                    productRepository.save(product);
                }
            }
        }
        
        Order saved = orderRepository.save(order);

        eventPublisher.publishEvent(new OrderStatusChangedEvent(
                saved.getId(),
                previousStatus,
                newStatus,
                saved.getUpdatedAt()
        ));

        return saved;
    }

    private boolean isValidTransition(OrderStatus current, OrderStatus target) {
        return switch (current) {
            case PENDING -> target == OrderStatus.CONFIRMED || target == OrderStatus.CANCELLED;
            case CONFIRMED -> target == OrderStatus.PROCESSING || target == OrderStatus.SHIPPED || target == OrderStatus.CANCELLED;
            case PROCESSING -> target == OrderStatus.SHIPPED || target == OrderStatus.CANCELLED;
            case SHIPPED -> target == OrderStatus.DELIVERED || target == OrderStatus.RETURNED;
            case DELIVERED -> target == OrderStatus.RETURNED;
            case CANCELLED, COMPLETED, RETURNED, REFUNDED -> false;
        };
    }
}
