package com.reco.productrecommendation.modules.category.domain.event;

import java.time.LocalDateTime;

/**
 * Événement de domaine publié quand une catégorie est mise à jour.
 * Permet aux autres modules de réagir (ex: reindexation de recherche, notificationss).
 */
public class CategoryUpdatedEvent {
    private final Long categoryId;
    private final String name;
    private final String slug;
    private final Boolean isActive;
    private final LocalDateTime updatedAt;

    public CategoryUpdatedEvent(Long categoryId, String name, String slug, Boolean isActive, LocalDateTime updatedAt) {
        this.categoryId = categoryId;
        this.name = name;
        this.slug = slug;
        this.isActive = isActive;
        this.updatedAt = updatedAt;
    }

    public Long getCategoryId() { return categoryId; }
    public String getName() { return name; }
    public String getSlug() { return slug; }
    public Boolean getIsActive() { return isActive; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
