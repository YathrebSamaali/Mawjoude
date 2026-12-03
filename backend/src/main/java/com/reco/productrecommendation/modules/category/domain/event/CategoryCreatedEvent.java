package com.reco.productrecommendation.modules.category.domain.event;

import java.time.LocalDateTime;

/**
 * Événement de domaine publié quand une catégorie est créée.
 * Permet aux autres modules de réagir (ex: indexation de recherche, notification).
 */
public class CategoryCreatedEvent {
    private final Long categoryId;
    private final String name;
    private final String slug;
    private final Long parentId;
    private final LocalDateTime createdAt;

    public CategoryCreatedEvent(Long categoryId, String name, String slug, Long parentId, LocalDateTime createdAt) {
        this.categoryId = categoryId;
        this.name = name;
        this.slug = slug;
        this.parentId = parentId;
        this.createdAt = createdAt;
    }

    public Long getCategoryId() { return categoryId; }
    public String getName() { return name; }
    public String getSlug() { return slug; }
    public Long getParentId() { return parentId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
