package com.reco.productrecommendation.modules.cart.repository;

import com.reco.productrecommendation.modules.cart.entity.CartItem;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.user.entity.User;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.NoRepositoryBean;
import org.springframework.data.repository.query.Param;

/**
 * Port d'adaptation pour la persistance du panier.
 * Découple la logique métier de l'implémentation de persistance.
 */
@NoRepositoryBean
public interface CartRepositoryPort extends JpaRepository<CartItem, Long> {

    /**
     * Récupère un article du panier par ID
     */
    Optional<CartItem> findById(Long id);

    /**
     * Récupère tous les articles du panier d'un utilisateur
     */
    List<CartItem> findByUser(User user);

    /**
     * Récupère un article du panier par utilisateur et produit
     */
    Optional<CartItem> findByUserAndProduct(User user, Product product);

    /**
     * Supprime un article du panier
     */
    void delete(CartItem cartItem);

    /**
     * Supprime tous les articles du panier d'un utilisateur
     */
    void deleteByUser(User user);

    /**
     * Supprime un article du panier par utilisateur et produit
     */
    void deleteByUserAndProduct(User user, Product product);

    /**
     * Compte les articles du panier d'un utilisateur
     */
    @Query("select count(ci) from CartItem ci where ci.user.id = :userId")
    long countByUserId(@Param("userId") Long userId);

    /**
     * Compte les articles pour un utilisateur et un produit spécifiques
     */
    @Query("select count(ci) from CartItem ci where ci.user.id = :userId and ci.product.id = :productId")
    long countByUserIdAndProductId(@Param("userId") Long userId, @Param("productId") Long productId);

    /**
     * Calcule le total du panier d'un utilisateur
     */
    @Query("select coalesce(sum(ci.quantity * ci.unitPrice), 0) from CartItem ci where ci.user.id = :userId")
    BigDecimal calculateTotalByUserId(@Param("userId") Long userId);

    /**
     * Vérifie si un produit est dans le panier
     */
    boolean existsByUserAndProduct(User user, Product product);

    /**
     * Récupère tous les articles du panier d'un utilisateur avec leurs produits
     */
    @Query("SELECT ci FROM CartItem ci WHERE ci.user.id = :userId")
    List<CartItem> findAllByUserId(@Param("userId") Long userId);

    /**
     * Récupère les articles du panier avec des réservations expirées
     */
    @Query("SELECT ci FROM CartItem ci WHERE ci.reservationExpiresAt IS NOT NULL AND ci.reservationExpiresAt < :now")
    List<CartItem> findExpiredReservations(@Param("now") java.time.LocalDateTime now);
}
