package com.reco.productrecommendation.modules.order.application;

import com.reco.productrecommendation.common.enums.OrderStatus;
import com.reco.productrecommendation.config.ShippingConfig;
import com.reco.productrecommendation.modules.cart.repository.CartRepositoryPort;
import com.reco.productrecommendation.modules.cart.services.CartService;
import com.reco.productrecommendation.modules.order.domain.event.OrderCreatedEvent;
import com.reco.productrecommendation.modules.order.dto.OrderDTO;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.entity.OrderItem;
import com.reco.productrecommendation.modules.order.exception.InvalidOrderException;
import com.reco.productrecommendation.modules.order.mapper.OrderMapper;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.stock.StockReservationService;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@Transactional
public class CreateOrderUseCase {
    private final OrderRepository orderRepository;
    private final CartRepositoryPort cartRepository;
    private final UserRepositoryPort userRepository;
    private final ProductRepository productRepository;
    private final OrderMapper orderMapper;
    private final ApplicationEventPublisher eventPublisher;
    private final CartService cartService;
    private final ShippingConfig shippingConfig;
    private final StockReservationService stockReservationService;

    public CreateOrderUseCase(
            OrderRepository orderRepository,
            CartRepositoryPort cartRepository,
            UserRepositoryPort userRepository,
            ProductRepository productRepository,
            OrderMapper orderMapper,
            ApplicationEventPublisher eventPublisher,
            CartService cartService,
            ShippingConfig shippingConfig,
            StockReservationService stockReservationService
    ) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderMapper = orderMapper;
        this.eventPublisher = eventPublisher;
        this.cartService = cartService;
        this.shippingConfig = shippingConfig;
        this.stockReservationService = stockReservationService;
    }

    public OrderDTO execute(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));

        if (cartService.isCartEmpty(userId)) {
            throw InvalidOrderException.emptyCart();
        }

        var cart = cartService.getCart(userId);
        Order order = new Order();
        order.setUser(user);
        order.setStatus(OrderStatus.PENDING);
        order.setCreatedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());

        for (var cartItem : cart.items()) {
            Product product = productRepository.findById(cartItem.productId())
                    .orElseThrow(() -> new IllegalArgumentException("Produit non trouvé avec l'ID: " + cartItem.productId()));
            OrderItem item = new OrderItem(order, product, cartItem.quantity(), product.getPrice());
            order.addItem(item);
            
            // Convertir la réservation en vente définitive (décrémenter le stock réel)
            stockReservationService.convertReservationToSale(cartItem.productId(), cartItem.quantity());
        }

        // Calculate delivery fee based on shipping configuration
        order.calculateDeliveryFee(shippingConfig.getFreeThreshold(), shippingConfig.getDeliveryFee());
        order.recalculateTotal();

        Order savedOrder = orderRepository.save(order);
        cartRepository.deleteByUser(user);

        eventPublisher.publishEvent(new OrderCreatedEvent(
                savedOrder.getId(),
                user.getId(),
                order.getItems().size(),
                savedOrder.getTotal(),
                savedOrder.getCreatedAt()
        ));

        return orderMapper.toDTO(savedOrder);
    }
}
