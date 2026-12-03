package com.reco.productrecommendation.modules.order.repository;

import com.reco.productrecommendation.common.enums.OrderStatus;
import com.reco.productrecommendation.modules.order.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Port d'adaptation pour la persistance des commandes.
 * Découple la logique métier de l'implémentation de persistance.
 */
public interface OrderRepositoryPort {
    /**
     * Sauvegarde une commande
     */
    Order save(Order order);

    /**
     * Récupère une commande par ID
     */
    Optional<Order> findById(Long id);

    /**
     * Récupère toutes les commandes d'un utilisateur avec pagination
     */
    Page<Order> findByUserId(Long userId, Pageable pageable);

    /**
     * Récupère toutes les commandes d'un utilisateur
     */
    List<Order> findByUserId(Long userId);

    /**
     * Récupère les commandes par statut
     */
    List<Order> findByStatus(OrderStatus status);

    /**
     * Récupère les commandes d'un utilisateur avec un statut spécifique
     */
    List<Order> findByUserIdAndStatus(Long userId, OrderStatus status);

    /**
     * Récupère les commandes créées entre deux dates
     */
    List<Order> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);

    /**
     * Supprime une commande
     */
    void delete(Order order);

    /**
     * Supprime une commande par ID
     */
    void deleteById(Long id);

    /**
     * Vérifie si une commande existe
     */
    boolean existsById(Long id);

    /**
     * Compte les commandes d'un utilisateur
     */
    long countByUserId(Long userId);
}
