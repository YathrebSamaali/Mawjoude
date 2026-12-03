package com.reco.productrecommendation.modules.category.application;

import com.reco.productrecommendation.modules.category.domain.event.CategoryCreatedEvent;
import com.reco.productrecommendation.modules.category.dto.CategoryRequest;
import com.reco.productrecommendation.modules.category.dto.CategoryResponse;
import com.reco.productrecommendation.modules.category.entity.Category;
import com.reco.productrecommendation.modules.category.exception.DuplicateCategoryException;
import com.reco.productrecommendation.modules.category.mapper.CategoryMapper;
import com.reco.productrecommendation.modules.category.repository.CategoryRepositoryPort;
import com.reco.productrecommendation.modules.category.validation.CategoryValidator;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CreateCategoryUseCase {

    private final CategoryRepositoryPort categoryRepository;
    private final CategoryMapper categoryMapper;
    private final CategoryValidator categoryValidator;
    private final ApplicationEventPublisher eventPublisher;

    public CreateCategoryUseCase(CategoryRepositoryPort categoryRepository,
                                CategoryMapper categoryMapper,
                                CategoryValidator categoryValidator,
                                ApplicationEventPublisher eventPublisher) {
        this.categoryRepository = categoryRepository;
        this.categoryMapper = categoryMapper;
        this.categoryValidator = categoryValidator;
        this.eventPublisher = eventPublisher;
    }

    public CategoryResponse execute(CategoryRequest request) {
        String normalizedSlug = categoryValidator.validateAndNormalize(request);
        String trimmedName = request.name() == null ? null : request.name().trim();

        if (categoryRepository.existsBySlugIgnoreCase(normalizedSlug)) {
            throw DuplicateCategoryException.bySlug(normalizedSlug);
        }

        if (categoryRepository.existsByNameIgnoreCase(trimmedName)) {
            throw DuplicateCategoryException.byName(trimmedName);
        }

        categoryValidator.validateParent(request.parentId(), categoryRepository, null);

        Category category = categoryMapper.toEntity(request);
        category.setSlug(normalizedSlug);

        if (request.parentId() != null) {
            category.setParent(categoryRepository.findById(request.parentId()).orElse(null));
        }

        Category savedCategory = categoryRepository.save(category);

        eventPublisher.publishEvent(new CategoryCreatedEvent(
                savedCategory.getId(),
                savedCategory.getName(),
                savedCategory.getSlug(),
                savedCategory.getParent() != null ? savedCategory.getParent().getId() : null,
                savedCategory.getCreatedAt()
        ));

        return categoryMapper.toResponse(savedCategory);
    }
}
