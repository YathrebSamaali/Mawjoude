package com.reco.productrecommendation.modules.category.application;

import com.reco.productrecommendation.modules.category.domain.event.CategoryUpdatedEvent;
import com.reco.productrecommendation.modules.category.dto.CategoryResponse;
import com.reco.productrecommendation.modules.category.entity.Category;
import com.reco.productrecommendation.modules.category.exception.CategoryNotFoundException;
import com.reco.productrecommendation.modules.category.mapper.CategoryMapper;
import com.reco.productrecommendation.modules.category.repository.CategoryRepositoryPort;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ToggleCategoryStatusUseCase {

    private final CategoryRepositoryPort categoryRepository;
    private final CategoryMapper categoryMapper;
    private final ApplicationEventPublisher eventPublisher;

    public ToggleCategoryStatusUseCase(CategoryRepositoryPort categoryRepository,
                                      CategoryMapper categoryMapper,
                                      ApplicationEventPublisher eventPublisher) {
        this.categoryRepository = categoryRepository;
        this.categoryMapper = categoryMapper;
        this.eventPublisher = eventPublisher;
    }

    public CategoryResponse activate(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> CategoryNotFoundException.byId(id));

        category.setIsActive(true);
        Category updatedCategory = categoryRepository.save(category);

        publishStatusChangeEvent(updatedCategory);

        return categoryMapper.toResponse(updatedCategory);
    }

    public CategoryResponse deactivate(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> CategoryNotFoundException.byId(id));

        category.setIsActive(false);
        Category updatedCategory = categoryRepository.save(category);

        publishStatusChangeEvent(updatedCategory);

        return categoryMapper.toResponse(updatedCategory);
    }

    private void publishStatusChangeEvent(Category category) {
        eventPublisher.publishEvent(new CategoryUpdatedEvent(
                category.getId(),
                category.getName(),
                category.getSlug(),
                category.getIsActive(),
                category.getUpdatedAt()
        ));
    }
}
