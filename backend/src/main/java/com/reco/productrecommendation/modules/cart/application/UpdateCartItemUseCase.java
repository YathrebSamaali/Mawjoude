package com.reco.productrecommendation.modules.cart.application;

import com.reco.productrecommendation.modules.cart.dto.CartItemDTO;
import com.reco.productrecommendation.modules.cart.entity.CartItem;
import com.reco.productrecommendation.modules.cart.mapper.CartItemMapper;
import com.reco.productrecommendation.modules.cart.repository.CartRepositoryPort;
import com.reco.productrecommendation.modules.cart.exception.InvalidQuantityException;
import com.reco.productrecommendation.modules.cart.exception.CartItemNotFoundException;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.stock.StockReservationService;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Use Case : Mettre à jour la quantité d'un produit dans le panier
 * Clean Architecture - Application Service Layer
 */
@Service
@Transactional
public class UpdateCartItemUseCase {

    private final CartRepositoryPort cartRepository;
    private final UserRepositoryPort userRepository;
    private final ProductRepository productRepository;
    private final CartItemMapper cartItemMapper;
    private final StockReservationService stockReservationService;

    public UpdateCartItemUseCase(CartRepositoryPort cartRepository,
                                UserRepositoryPort userRepository,
                                ProductRepository productRepository,
                                CartItemMapper cartItemMapper,
                                StockReservationService stockReservationService) {
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.cartItemMapper = cartItemMapper;
        this.stockReservationService = stockReservationService;
    }

    /**
     * Met à jour la quantité d'un article du panier avec ajustement de réservation
     */
    @Caching(evict = {
            @CacheEvict(value = "cart", key = "#userId"),
            @CacheEvict(value = "cartCount", key = "#userId"),
            @CacheEvict(value = "cartTotal", key = "#userId"),
            @CacheEvict(value = "cartItems", key = "#userId")
    })
    public CartItemDTO execute(Long userId, Long productId, int newQuantity) {
        // Validation de la quantité
        if (newQuantity <= 0) {
            throw InvalidQuantityException.zeroOrNegative();
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new com.reco.productrecommendation.modules.user.exception.UserNotFoundException(userId));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + productId));

        CartItem cartItem = cartRepository.findByUserAndProduct(user, product)
                .orElseThrow(() -> CartItemNotFoundException.byProductId(userId, productId));

        int oldQuantity = cartItem.getQuantity();

        // Ajuster la réservation de stock
        stockReservationService.adjustReservation(productId, oldQuantity, newQuantity);

        cartItem.setQuantity(newQuantity);
        // Update reservation expiration
        cartItem.setReservationExpiresAt(stockReservationService.calculateReservationExpiration());
        CartItem updatedItem = cartRepository.save(cartItem);

        return cartItemMapper.toDTO(updatedItem);
    }
}
