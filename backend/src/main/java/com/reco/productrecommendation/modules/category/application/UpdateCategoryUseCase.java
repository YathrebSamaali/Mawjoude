package com.reco.productrecommendation.modules.category.application;

import com.reco.productrecommendation.modules.category.domain.event.CategoryUpdatedEvent;
import com.reco.productrecommendation.modules.category.dto.CategoryRequest;
import com.reco.productrecommendation.modules.category.dto.CategoryResponse;
import com.reco.productrecommendation.modules.category.entity.Category;
import com.reco.productrecommendation.modules.category.exception.CategoryNotFoundException;
import com.reco.productrecommendation.modules.category.exception.DuplicateCategoryException;
import com.reco.productrecommendation.modules.category.mapper.CategoryMapper;
import com.reco.productrecommendation.modules.category.repository.CategoryRepositoryPort;
import com.reco.productrecommendation.modules.category.validation.CategoryValidator;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class UpdateCategoryUseCase {

    private final CategoryRepositoryPort categoryRepository;
    private final CategoryMapper categoryMapper;
    private final CategoryValidator categoryValidator;
    private final ApplicationEventPublisher eventPublisher;

    public UpdateCategoryUseCase(CategoryRepositoryPort categoryRepository,
                                CategoryMapper categoryMapper,
                                CategoryValidator categoryValidator,
                                ApplicationEventPublisher eventPublisher) {
        this.categoryRepository = categoryRepository;
        this.categoryMapper = categoryMapper;
        this.categoryValidator = categoryValidator;
        this.eventPublisher = eventPublisher;
    }

    public CategoryResponse execute(Long id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> CategoryNotFoundException.byId(id));

        String normalizedSlug = categoryValidator.validateAndNormalize(request);
        String trimmedName = request.name() == null ? null : request.name().trim();

        if (!category.getSlug().equalsIgnoreCase(normalizedSlug)
                && categoryRepository.existsBySlugIgnoreCaseAndIdNot(normalizedSlug, id)) {
            throw DuplicateCategoryException.bySlug(normalizedSlug);
        }

        if (!category.getName().equalsIgnoreCase(trimmedName)
                && categoryRepository.existsByNameIgnoreCaseAndIdNot(trimmedName, id)) {
            throw DuplicateCategoryException.byName(trimmedName);
        }

        categoryValidator.validateParent(request.parentId(), categoryRepository, id);

        category.setName(request.name());
        category.setSlug(normalizedSlug);
        category.setDescription(request.description());
        category.setImageUrl(request.imageUrl());
        category.setIsActive(request.active() == null ? true : request.active());

        if (request.parentId() != null) {
            category.setParent(categoryRepository.findById(request.parentId()).orElse(null));
        } else {
            category.setParent(null);
        }

        Category updatedCategory = categoryRepository.save(category);

        eventPublisher.publishEvent(new CategoryUpdatedEvent(
                updatedCategory.getId(),
                updatedCategory.getName(),
                updatedCategory.getSlug(),
                updatedCategory.getIsActive(),
                updatedCategory.getUpdatedAt()
        ));

        return categoryMapper.toResponse(updatedCategory);
    }
}
