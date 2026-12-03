package com.reco.productrecommendation.modules.cart.application;

import com.reco.productrecommendation.modules.cart.entity.CartItem;
import com.reco.productrecommendation.modules.cart.repository.CartRepositoryPort;
import com.reco.productrecommendation.modules.cart.exception.CartEmptyException;
import com.reco.productrecommendation.modules.cart.domain.event.CartClearedEvent;
import com.reco.productrecommendation.modules.stock.StockReservationService;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Use Case : Vider le panier d'un utilisateur
 * Clean Architecture - Application Service Layer
 */
@Service
@Transactional
public class ClearCartUseCase {

    private final CartRepositoryPort cartRepository;
    private final UserRepositoryPort userRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final StockReservationService stockReservationService;

    public ClearCartUseCase(CartRepositoryPort cartRepository,
                           UserRepositoryPort userRepository,
                           ApplicationEventPublisher eventPublisher,
                           StockReservationService stockReservationService) {
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.eventPublisher = eventPublisher;
        this.stockReservationService = stockReservationService;
    }

    /**
     * Vide le panier d'un utilisateur et libère toutes les réservations de stock
     */
    @Caching(evict = {
            @CacheEvict(value = "cart", key = "#userId"),
            @CacheEvict(value = "cartCount", key = "#userId"),
            @CacheEvict(value = "cartTotal", key = "#userId"),
            @CacheEvict(value = "cartItems", key = "#userId")
    })
    public void execute(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new com.reco.productrecommendation.modules.user.exception.UserNotFoundException(userId));

        long itemCount = cartRepository.countByUserId(userId);
        if (itemCount == 0) {
            throw CartEmptyException.alreadyEmpty();
        }

        BigDecimal cartTotal = cartRepository.calculateTotalByUserId(userId);

        // Récupérer tous les articles du panier pour libérer les réservations
        List<CartItem> cartItems = cartRepository.findAllByUserId(userId);
        
        // Libérer les réservations de stock pour chaque article
        for (CartItem cartItem : cartItems) {
            stockReservationService.releaseStock(cartItem.getProduct().getId(), cartItem.getQuantity());
        }

        cartRepository.deleteByUser(user);

        // Publier l'événement
        eventPublisher.publishEvent(
                new CartClearedEvent(
                        userId,
                        (int) itemCount,
                        cartTotal != null ? cartTotal : BigDecimal.ZERO,
                        LocalDateTime.now()
                )
        );
    }
}
