package com.reco.productrecommendation.modules.category.application;

import com.reco.productrecommendation.exceptions.BadRequestException;
import com.reco.productrecommendation.modules.category.entity.Category;
import com.reco.productrecommendation.modules.category.repository.CategoryRepositoryPort;
import com.reco.productrecommendation.modules.category.exception.CategoryNotFoundException;
import com.reco.productrecommendation.modules.category.domain.event.CategoryDeletedEvent;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;

/**
 * Use Case : Supprimer une catégorie.
 * Clean Architecture - Application Service Layer
 * Encapsule la logique métier de suppression de catégorie.
 */
@Service
@Transactional
public class DeleteCategoryUseCase {
    
    private final CategoryRepositoryPort categoryRepository;
    private final ProductRepository productRepository;
    private final ApplicationEventPublisher eventPublisher;

    public DeleteCategoryUseCase(CategoryRepositoryPort categoryRepository,
                                 ProductRepository productRepository,
                                 ApplicationEventPublisher eventPublisher) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.eventPublisher = eventPublisher;
    }

    /**
     * Supprime une catégorie par ID.
     * @param id ID de la catégorie à supprimer
     * @throws CategoryNotFoundException si la catégorie n'existe pas
     */
    public void execute(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> CategoryNotFoundException.byId(id));

        long productCount = productRepository.countByCategoryEntityId(id);
        if (productCount > 0) {
            throw new BadRequestException("Impossible de supprimer une catégorie liée à des produits existants (" + productCount + " produit(s)).");
        }

        // Sauvegarder les informations avant suppression pour l'événement
        String name = category.getName();
        String slug = category.getSlug();

        // Supprimer la catégorie
        categoryRepository.deleteById(id);

        // Publier l'événement de suppression
        eventPublisher.publishEvent(
                new CategoryDeletedEvent(
                        id,
                        name,
                        slug,
                        LocalDateTime.now()
                )
        );
    }
}
