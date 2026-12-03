package com.reco.productrecommendation.modules.category.service;

import com.reco.productrecommendation.modules.category.application.CreateCategoryUseCase;
import com.reco.productrecommendation.modules.category.application.DeleteCategoryUseCase;
import com.reco.productrecommendation.modules.category.application.ToggleCategoryStatusUseCase;
import com.reco.productrecommendation.modules.category.application.UpdateCategoryUseCase;
import com.reco.productrecommendation.modules.category.dto.CategoryRequest;
import com.reco.productrecommendation.modules.category.dto.CategoryResponse;
import com.reco.productrecommendation.modules.category.dto.CategoryTreeResponse;
import com.reco.productrecommendation.modules.category.entity.Category;
import com.reco.productrecommendation.modules.category.exception.CategoryNotFoundException;
import com.reco.productrecommendation.modules.category.mapper.CategoryMapper;
import com.reco.productrecommendation.modules.category.repository.CategoryRepositoryPort;
import com.reco.productrecommendation.modules.product.dto.ProductResponseDTO;
import com.reco.productrecommendation.modules.product.mapper.ProductMapper;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class CategoryService {

    private final CategoryRepositoryPort categoryRepository;
    private final CategoryMapper categoryMapper;
    private final ProductRepository productRepository;
    private final ProductMapper productMapper;
    private final CreateCategoryUseCase createCategoryUseCase;
    private final UpdateCategoryUseCase updateCategoryUseCase;
    private final DeleteCategoryUseCase deleteCategoryUseCase;
    private final ToggleCategoryStatusUseCase toggleCategoryStatusUseCase;

    public CategoryService(CategoryRepositoryPort categoryRepository,
                          CategoryMapper categoryMapper,
                          ProductRepository productRepository,
                          ProductMapper productMapper,
                          CreateCategoryUseCase createCategoryUseCase,
                          UpdateCategoryUseCase updateCategoryUseCase,
                          DeleteCategoryUseCase deleteCategoryUseCase,
                          ToggleCategoryStatusUseCase toggleCategoryStatusUseCase) {
        this.categoryRepository = categoryRepository;
        this.categoryMapper = categoryMapper;
        this.productRepository = productRepository;
        this.productMapper = productMapper;
        this.createCategoryUseCase = createCategoryUseCase;
        this.updateCategoryUseCase = updateCategoryUseCase;
        this.deleteCategoryUseCase = deleteCategoryUseCase;
        this.toggleCategoryStatusUseCase = toggleCategoryStatusUseCase;
    }

    @Transactional(readOnly = true)
    public Page<CategoryResponse> getAllCategories(Pageable pageable) {
        return categoryRepository.findAll(pageable)
                .map(category -> categoryMapper.toResponse(category, productRepository.countByCategoryEntityId(category.getId())));
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> getActiveCategories() {
        return categoryRepository.findAllActive().stream()
                .map(category -> categoryMapper.toResponse(category, productRepository.countByCategoryEntityId(category.getId())))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<CategoryResponse> getActiveCategories(Pageable pageable) {
        return categoryRepository.findAllActive(pageable)
                .map(category -> categoryMapper.toResponse(category, productRepository.countByCategoryEntityId(category.getId())));
    }

    @Transactional(readOnly = true)
    public CategoryResponse getCategoryById(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> CategoryNotFoundException.byId(id));
        return categoryMapper.toResponse(category, productRepository.countByCategoryEntityId(category.getId()));
    }

    @Transactional(readOnly = true)
    public CategoryResponse getCategoryBySlug(String slug) {
        Category category = categoryRepository.findBySlug(slug)
                .orElseThrow(() -> CategoryNotFoundException.bySlug(slug));
        return categoryMapper.toResponse(category, productRepository.countByCategoryEntityId(category.getId()));
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> getSubcategories(Long parentId) {
        return categoryRepository.findByParentId(parentId).stream()
                .map(category -> categoryMapper.toResponse(category, productRepository.countByCategoryEntityId(category.getId())))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<CategoryResponse> getSubcategories(Long parentId, Pageable pageable) {
        return categoryRepository.findByParentId(parentId, pageable)
                .map(category -> categoryMapper.toResponse(category, productRepository.countByCategoryEntityId(category.getId())));
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> getActiveSubcategories(Long parentId) {
        return categoryRepository.findActiveByParentId(parentId).stream()
                .map(category -> categoryMapper.toResponse(category, productRepository.countByCategoryEntityId(category.getId())))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<CategoryResponse> getActiveSubcategories(Long parentId, Pageable pageable) {
        return categoryRepository.findActiveByParentId(parentId, pageable)
                .map(category -> categoryMapper.toResponse(category, productRepository.countByCategoryEntityId(category.getId())));
    }

    @Transactional(readOnly = true)
    public Page<CategoryResponse> searchCategories(String query, Pageable pageable) {
        if (query == null || query.isBlank()) {
            return getAllCategories(pageable);
        }
        return categoryRepository.search(query, pageable)
                .map(category -> categoryMapper.toResponse(category, productRepository.countByCategoryEntityId(category.getId())));
    }

    @Transactional(readOnly = true)
    public List<CategoryTreeResponse> getCategoryTree() {
        return categoryRepository.findRootCategories().stream()
                .map(categoryMapper::toTreeResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> getActiveRootCategories() {
        return categoryRepository.findActiveRootCategories().stream()
                .map(category -> categoryMapper.toResponse(category, productRepository.countByCategoryEntityId(category.getId())))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<ProductResponseDTO> getProductsByCategoryId(Long categoryId, String name, String brand,
                                                             java.math.BigDecimal minPrice, java.math.BigDecimal maxPrice,
                                                             Boolean available, Boolean promotion, Float minRating,
                                                             Pageable pageable) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> CategoryNotFoundException.byId(categoryId));

        if (!Boolean.TRUE.equals(category.getIsActive())) {
            throw CategoryNotFoundException.byId(categoryId);
        }

        List<Long> categoryIds = collectCategoryIds(category);
        return productRepository.findByCategoryEntityIdInAndFilters(categoryIds, name, brand, minPrice, maxPrice, available, minRating, promotion, pageable)
                .map(productMapper::toResponseDTO);
    }

    private List<Long> collectCategoryIds(Category category) {
        if (category == null || category.getId() == null) {
            return java.util.List.of();
        }

        java.util.List<Long> categoryIds = new java.util.ArrayList<>();
        categoryIds.add(category.getId());

        if (category.getChildren() != null) {
            for (Category child : category.getChildren()) {
                if (Boolean.TRUE.equals(child.getIsActive())) {
                    categoryIds.addAll(collectCategoryIds(child));
                }
            }
        }

        return categoryIds.stream().distinct().toList();
    }

    public CategoryResponse createCategory(CategoryRequest request) {
        return createCategoryUseCase.execute(request);
    }

    public CategoryResponse updateCategory(Long id, CategoryRequest request) {
        return updateCategoryUseCase.execute(id, request);
    }

    public void deleteCategory(Long id) {
        deleteCategoryUseCase.execute(id);
    }

    public CategoryResponse activateCategory(Long id) {
        return toggleCategoryStatusUseCase.activate(id);
    }

    public CategoryResponse deactivateCategory(Long id) {
        return toggleCategoryStatusUseCase.deactivate(id);
    }
}
