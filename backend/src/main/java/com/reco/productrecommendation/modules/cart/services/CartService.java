package com.reco.productrecommendation.modules.cart.services;

import com.reco.productrecommendation.modules.cart.dto.CartDTO;
import com.reco.productrecommendation.modules.cart.entity.CartItem;
import com.reco.productrecommendation.modules.cart.exception.CartEmptyException;
import com.reco.productrecommendation.modules.cart.mapper.CartMapper;
import com.reco.productrecommendation.modules.cart.repository.CartRepositoryPort;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/**
 * CartService - Couche métier pour la gestion globale du panier
 * Clean Architecture : Contient les opérations de lecture simples
 * Les opérations d'écriture sont déléguées aux Use Cases
 */
@Service
@Transactional
public class CartService {

    private final CartRepositoryPort cartRepository;
    private final UserRepositoryPort userRepository;
    private final CartMapper cartMapper;

    public CartService(CartRepositoryPort cartRepository,
                      UserRepositoryPort userRepository,
                      CartMapper cartMapper) {
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.cartMapper = cartMapper;
    }

    /**
     * Récupère le panier complet d'un utilisateur (READ-ONLY)
     */
    @Transactional(readOnly = true)
    @Cacheable(value = "cart", key = "#userId")
    public CartDTO getCart(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new com.reco.productrecommendation.modules.user.exception.UserNotFoundException(userId));

        List<CartItem> cartItems = cartRepository.findByUser(user);
        BigDecimal total = cartItems.stream()
                .map(CartItem::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return cartMapper.toDTO(user, cartItems, total);
    }

    /**
     * Récupère le nombre d'articles dans le panier (READ-ONLY)
     */
    @Transactional(readOnly = true)
    @Cacheable(value = "cartCount", key = "#userId")
    public long getCartItemCount(Long userId) {
        return cartRepository.countByUserId(userId);
    }

    /**
     * Calcule le total du panier (READ-ONLY)
     */
    @Transactional(readOnly = true)
    @Cacheable(value = "cartTotal", key = "#userId")
    public BigDecimal calculateTotal(Long userId) {
        BigDecimal total = cartRepository.calculateTotalByUserId(userId);
        return total != null ? total : BigDecimal.ZERO;
    }

    /**
     * Vérifie si le panier est vide (READ-ONLY)
     */
    @Transactional(readOnly = true)
    public boolean isCartEmpty(Long userId) {
        return cartRepository.countByUserId(userId) == 0;
    }

    /**
     * Valide le panier avant la confirmation de commande (READ-ONLY)
     */
    @Transactional(readOnly = true)
    public boolean validateCart(Long userId) {
        if (isCartEmpty(userId)) {
            throw CartEmptyException.cannotCheckout();
        }
        return true;
    }
}
