package com.reco.productrecommendation.modules.category.repository;

import com.reco.productrecommendation.modules.category.entity.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

/**
 * Port d'adaptation pour la persistance des catégories.
 * Découple la logique métier de l'implémentation de persistance.
 * Permet de changer de persistence layer sans impacter le domaine.
 */
public interface CategoryRepositoryPort {
    /**
     * Sauvegarde une catégorie
     */
    Category save(Category category);

    /**
     * Récupère une catégorie par ID
     */
    Optional<Category> findById(Long id);

    /**
     * Récupère une catégorie par slug
     */
    Optional<Category> findBySlug(String slug);

    /**
     * Récupère toutes les catégories avec pagination
     */
    Page<Category> findAll(Pageable pageable);

    /**
     * Récupère toutes les catégories actives
     */
    List<Category> findAllActive();

    /**
     * Récupère toutes les catégories actives avec pagination
     */
    Page<Category> findAllActive(Pageable pageable);

    /**
     * Récupère les sous-catégories d'une catégorie parent
     */
    List<Category> findByParentId(Long parentId);

    /**
     * Récupère les sous-catégories d'une catégorie parent avec pagination
     */
    Page<Category> findByParentId(Long parentId, Pageable pageable);

    /**
     * Récupère toutes les sous-catégories actives d'une catégorie parent
     */
    List<Category> findActiveByParentId(Long parentId);

    /**
     * Récupère toutes les sous-catégories actives d'une catégorie parent avec pagination
     */
    Page<Category> findActiveByParentId(Long parentId, Pageable pageable);

    /**
     * Recherche les catégories par nom ou slug.
     */
    Page<Category> search(String query, Pageable pageable);

    /**
     * Recherche les catégories actives par nom ou slug.
     */
    Page<Category> searchActive(String query, Pageable pageable);

    /**
     * Récupère les catégories racines actives.
     */
    List<Category> findActiveRootCategories();

    /**
     * Récupère les catégories racines.
     */
    List<Category> findRootCategories();

    /**
     */
    void delete(Category category);

    /**
     * Supprime une catégorie par ID
     */
    void deleteById(Long id);

    /**
     * Compte le nombre de catégories
     */
    long count();

    /**
     * Vérifie si une catégorie existe avec un slug (insensible à la casse)
     */
    boolean existsBySlugIgnoreCase(String slug);

    /**
     * Vérifie si une catégorie existe avec un slug (insensible à la casse, sauf celle avec l'ID donné)
     */
    boolean existsBySlugIgnoreCaseAndIdNot(String slug, Long id);

    /**
     * Vérifie si une catégorie existe avec un nom (insensible à la casse)
     */
    boolean existsByNameIgnoreCase(String name);

    /**
     * Vérifie si une catégorie existe avec un nom (insensible à la casse, sauf celle avec l'ID donné)
     */
    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    /**
     * Vérifie si une catégorie existe par ID
     */
    boolean existsById(Long id);
}
