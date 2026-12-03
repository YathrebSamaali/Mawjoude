package com.reco.productrecommendation.modules.cart.application;

import java.math.BigDecimal;

import com.reco.productrecommendation.modules.cart.dto.CartItemDTO;
import com.reco.productrecommendation.modules.cart.entity.CartItem;
import com.reco.productrecommendation.modules.cart.mapper.CartItemMapper;
import com.reco.productrecommendation.modules.cart.repository.CartRepositoryPort;
import com.reco.productrecommendation.modules.cart.exception.InvalidQuantityException;
import com.reco.productrecommendation.modules.cart.exception.ProductUnavailableException;
import com.reco.productrecommendation.modules.cart.domain.event.ProductAddedToCartEvent;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.stock.StockReservationService;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.offer.entity.Offer;
import com.reco.productrecommendation.modules.offer.repository.OfferRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Use Case : Ajouter un produit au panier
 * Clean Architecture - Application Service Layer
 */
@Service
@Transactional
public class AddToCartUseCase {

    private final CartRepositoryPort cartRepository;
    private final UserRepositoryPort userRepository;
    private final ProductRepository productRepository;
    private final CartItemMapper cartItemMapper;
    private final ApplicationEventPublisher eventPublisher;
    private final StockReservationService stockReservationService;
    private final OfferRepository offerRepository;

    public AddToCartUseCase(CartRepositoryPort cartRepository,
                           UserRepositoryPort userRepository,
                           ProductRepository productRepository,
                           CartItemMapper cartItemMapper,
                           ApplicationEventPublisher eventPublisher,
                           StockReservationService stockReservationService,
                           OfferRepository offerRepository) {
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.cartItemMapper = cartItemMapper;
        this.eventPublisher = eventPublisher;
        this.stockReservationService = stockReservationService;
        this.offerRepository = offerRepository;
    }

    /**
     * Ajoute un produit au panier avec validation et réservation de stock
     */
    @Caching(evict = {
            @CacheEvict(value = "cart", key = "#userId"),
            @CacheEvict(value = "cartCount", key = "#userId"),
            @CacheEvict(value = "cartTotal", key = "#userId"),
            @CacheEvict(value = "cartItems", key = "#userId")
    })
    public CartItemDTO execute(Long userId, Long productId, int quantity) {
        // Validation de la quantité
        if (quantity <= 0) {
            throw InvalidQuantityException.zeroOrNegative();
        }

        // Récupérer l'utilisateur
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new com.reco.productrecommendation.modules.user.exception.UserNotFoundException(userId));

        // Récupérer le produit
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> ProductUnavailableException.notFound(productId));

        // Vérifier s'il y a une offre promotionnelle active pour ce produit
        List<Offer> activeOffers = offerRepository.findActiveOffersForProduct(productId, LocalDateTime.now());
        BigDecimal promotionPrice = null;
        if (!activeOffers.isEmpty()) {
            // Prendre la première offre active (pourrait être amélioré pour choisir la meilleure)
            Offer offer = activeOffers.get(0);
            promotionPrice = offer.calculateDiscountedPrice(product.getPrice());
        }

        // Vérifier si le produit est déjà dans le panier
        CartItem cartItem = cartRepository.findByUserAndProduct(user, product)
                .orElse(null);

        int oldQuantity = cartItem != null ? cartItem.getQuantity() : 0;
        int quantityToAdd = quantity;

        if (cartItem != null) {
            // Si le produit est déjà dans le panier, on ajuste la réservation
            stockReservationService.adjustReservation(productId, oldQuantity, oldQuantity + quantity);
            cartItem.setQuantity(oldQuantity + quantity);
            // Mettre à jour le prix promotionnel s'il y a une nouvelle offre
            cartItem.setPromotionPrice(promotionPrice);
        } else {
            // Nouvelle réservation de stock
            stockReservationService.reserveStock(productId, quantity);
            // Créer un nouvel article avec le prix promotionnel si applicable
            cartItem = new CartItem(user, product, quantity, product.getPrice(), promotionPrice);
            // Set reservation expiration
            cartItem.setReservationExpiresAt(stockReservationService.calculateReservationExpiration());
        }

        CartItem savedItem = cartRepository.save(cartItem);

        // Publier l'événement
        eventPublisher.publishEvent(
                new ProductAddedToCartEvent(
                        savedItem.getId(),
                        userId,
                        productId,
                        product.getName(),
                        quantityToAdd,
                        product.getPrice(),
                        LocalDateTime.now()
                )
        );

        return cartItemMapper.toDTO(savedItem);
    }
}
