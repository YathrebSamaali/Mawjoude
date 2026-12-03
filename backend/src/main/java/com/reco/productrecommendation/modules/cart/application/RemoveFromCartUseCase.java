package com.reco.productrecommendation.modules.cart.application;

import com.reco.productrecommendation.modules.cart.entity.CartItem;
import com.reco.productrecommendation.modules.cart.repository.CartRepositoryPort;
import com.reco.productrecommendation.modules.cart.exception.CartItemNotFoundException;
import com.reco.productrecommendation.modules.cart.domain.event.ProductRemovedFromCartEvent;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.stock.StockReservationService;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;

/**
 * Use Case : Retirer un produit du panier
 * Clean Architecture - Application Service Layer
 */
@Service
@Transactional
public class RemoveFromCartUseCase {

    private final CartRepositoryPort cartRepository;
    private final UserRepositoryPort userRepository;
    private final ProductRepository productRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final StockReservationService stockReservationService;

    public RemoveFromCartUseCase(CartRepositoryPort cartRepository,
                                UserRepositoryPort userRepository,
                                ProductRepository productRepository,
                                ApplicationEventPublisher eventPublisher,
                                StockReservationService stockReservationService) {
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.eventPublisher = eventPublisher;
        this.stockReservationService = stockReservationService;
    }

    /**
     * Retire un produit du panier et libère la réservation de stock
     */
    @Caching(evict = {
            @CacheEvict(value = "cart", key = "#userId"),
            @CacheEvict(value = "cartCount", key = "#userId"),
            @CacheEvict(value = "cartTotal", key = "#userId"),
            @CacheEvict(value = "cartItems", key = "#userId")
    })
    public void execute(Long userId, Long productId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new com.reco.productrecommendation.modules.user.exception.UserNotFoundException(userId));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + productId));

        CartItem cartItem = cartRepository.findByUserAndProduct(user, product)
                .orElseThrow(() -> CartItemNotFoundException.byProductId(userId, productId));

        int quantity = cartItem.getQuantity();

        cartRepository.delete(cartItem);

        // Libérer la réservation de stock
        stockReservationService.releaseStock(productId, quantity);

        // Publier l'événement
        eventPublisher.publishEvent(
                new ProductRemovedFromCartEvent(
                        userId,
                        productId,
                        product.getName(),
                        LocalDateTime.now()
                )
        );
    }
}
