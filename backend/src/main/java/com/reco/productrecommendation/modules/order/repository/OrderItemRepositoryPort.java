package com.reco.productrecommendation.modules.order.repository;

import com.reco.productrecommendation.modules.order.entity.OrderItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

/**
 * Port d'adaptation pour la persistance des articles de commande.
 */
public interface OrderItemRepositoryPort {
    /**
     * Sauvegarde un article de commande
     */
    OrderItem save(OrderItem orderItem);

    /**
     * Récupère un article par ID
     */
    Optional<OrderItem> findById(Long id);

    /**
     * Récupère tous les articles d'une commande
     */
    List<OrderItem> findByOrderId(Long orderId);

    /**
     * Récupère tous les articles d'un produit
     */
    List<OrderItem> findByProductId(Long productId);

    /**
     * Récupère tous les articles paginés
     */
    Page<OrderItem> findAll(Pageable pageable);

    /**
     * Supprime un article de commande
     */
    void delete(OrderItem orderItem);

    /**
     * Supprime un article par ID
     */
    void deleteById(Long id);

    /**
     * Vérifie si un article existe
     */
    boolean existsById(Long id);

    /**
     * Compte les articles d'une commande
     */
    long countByOrderId(Long orderId);
}
