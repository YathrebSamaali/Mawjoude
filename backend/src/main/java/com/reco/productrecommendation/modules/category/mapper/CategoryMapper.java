package com.reco.productrecommendation.modules.category.mapper;

import com.reco.productrecommendation.modules.category.dto.CategoryRequest;
import com.reco.productrecommendation.modules.category.dto.CategoryResponse;
import com.reco.productrecommendation.modules.category.dto.CategoryTreeResponse;
import com.reco.productrecommendation.modules.category.entity.Category;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class CategoryMapper {

    public CategoryResponse toResponse(Category category) {
        return toResponse(category, 0L);
    }

    public CategoryResponse toResponse(Category category, Long productCount) {
        if (category == null) {
            return null;
        }

        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getSlug(),
                category.getDescription(),
                category.getImageUrl(),
                category.getParent() != null ? category.getParent().getId() : null,
                category.getParent() != null ? category.getParent().getName() : null,
                category.getIsActive(),
                category.getDisplayOrder(),
                productCount,
                category.getCreatedAt(),
                category.getUpdatedAt()
        );
    }

    public CategoryTreeResponse toTreeResponse(Category category) {
        if (category == null) {
            return null;
        }

        List<CategoryTreeResponse> subCategories = category.getChildren() == null
                ? Collections.emptyList()
                : category.getChildren().stream()
                .filter(child -> Boolean.TRUE.equals(child.getIsActive()))
                .sorted(Comparator.comparing(Category::getName, String.CASE_INSENSITIVE_ORDER))
                .map(this::toTreeResponse)
                .collect(Collectors.toList());

        return new CategoryTreeResponse(
                category.getId(),
                category.getName(),
                category.getSlug(),
                category.getDescription(),
                category.getImageUrl(),
                category.getParent() != null ? category.getParent().getId() : null,
                category.getIsActive(),
                subCategories,
                category.getCreatedAt(),
                category.getUpdatedAt()
        );
    }

    public Category toEntity(CategoryRequest request) {
        if (request == null) {
            return null;
        }

        Category category = new Category();
        category.setName(request.name() == null ? null : request.name().trim());
        category.setDescription(request.description());
        category.setImageUrl(request.imageUrl());
        category.setDisplayOrder(request.displayOrder() == null ? 0 : request.displayOrder());
        category.setIsActive(request.active() == null ? true : request.active());
        return category;
    }
}
