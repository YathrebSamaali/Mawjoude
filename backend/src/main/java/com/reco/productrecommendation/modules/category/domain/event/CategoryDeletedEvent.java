package com.reco.productrecommendation.modules.category.domain.event;

import java.time.LocalDateTime;

/**
 * Événement de domaine publié quand une catégorie est supprimée.
 * Permet aux autres modules de réagir (ex: suppression de l'index de recherche).
 */
public class CategoryDeletedEvent {
    private final Long categoryId;
    private final String name;
    private final String slug;
    private final LocalDateTime deletedAt;

    public CategoryDeletedEvent(Long categoryId, String name, String slug, LocalDateTime deletedAt) {
        this.categoryId = categoryId;
        this.name = name;
        this.slug = slug;
        this.deletedAt = deletedAt;
    }

    public Long getCategoryId() { return categoryId; }
    public String getName() { return name; }
    public String getSlug() { return slug; }
    public LocalDateTime getDeletedAt() { return deletedAt; }
}
