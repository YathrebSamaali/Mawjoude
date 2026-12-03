package com.reco.productrecommendation.modules.category.repository;

import com.reco.productrecommendation.modules.category.entity.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository pour la persistance des catégories.
 * Implémente le port CategoryRepositoryPort pour découpler la logique métier.
 */
@Repository
public interface CategoryRepository extends JpaRepository<Category, Long>, CategoryRepositoryPort {
    
    Optional<Category> findBySlug(String slug);
    
    List<Category> findByParentId(Long parentId);

    Page<Category> findByParentId(Long parentId, Pageable pageable);

    @Query("SELECT c FROM Category c WHERE c.isActive = true ORDER BY c.name ASC")
    List<Category> findByIsActiveTrueOrderByNameAsc();

    @Query("SELECT c FROM Category c WHERE c.isActive = true ORDER BY c.name ASC")
    Page<Category> findByIsActiveTrueOrderByNameAsc(Pageable pageable);
    
    @Query("SELECT c FROM Category c WHERE c.isActive = true AND c.parent.id = :parentId ORDER BY c.name ASC")
    List<Category> findActiveByParentIdOrderByName(@Param("parentId") Long parentId);

    @Query("SELECT c FROM Category c WHERE c.isActive = true AND c.parent.id = :parentId ORDER BY c.name ASC")
    Page<Category> findActiveByParentIdOrderByName(@Param("parentId") Long parentId, Pageable pageable);

    @Query("SELECT c FROM Category c WHERE LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(c.slug) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Category> search(@Param("query") String query, Pageable pageable);

    @Query("SELECT c FROM Category c WHERE c.isActive = true AND (LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(c.slug) LIKE LOWER(CONCAT('%', :query, '%'))) ORDER BY c.name ASC")
    Page<Category> searchActive(@Param("query") String query, Pageable pageable);

    @Query("SELECT c FROM Category c WHERE c.isActive = true AND c.parent IS NULL ORDER BY c.name ASC")
    List<Category> findActiveRootCategories();

    @Query("SELECT c FROM Category c WHERE c.parent IS NULL ORDER BY c.name ASC")
    List<Category> findRootCategories();
    
    boolean existsBySlugIgnoreCase(String slug);
    
    boolean existsBySlugIgnoreCaseAndIdNot(String slug, Long id);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    @Override
    default List<Category> findAllActive() {
        return findByIsActiveTrueOrderByNameAsc();
    }

    @Override
    default Page<Category> findAllActive(Pageable pageable) {
        return findByIsActiveTrueOrderByNameAsc(pageable);
    }

    @Override
    default List<Category> findActiveByParentId(Long parentId) {
        return findActiveByParentIdOrderByName(parentId);
    }

    @Override
    default Page<Category> findActiveByParentId(Long parentId, Pageable pageable) {
        return findActiveByParentIdOrderByName(parentId, pageable);
    }

}
