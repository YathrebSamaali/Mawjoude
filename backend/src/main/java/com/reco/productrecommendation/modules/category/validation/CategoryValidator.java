package com.reco.productrecommendation.modules.category.validation;

import com.reco.productrecommendation.modules.category.dto.CategoryRequest;
import com.reco.productrecommendation.modules.category.entity.Category;
import com.reco.productrecommendation.modules.category.exception.CategoryNotFoundException;
import com.reco.productrecommendation.modules.category.exception.InvalidCategoryException;
import com.reco.productrecommendation.modules.category.repository.CategoryRepositoryPort;
import org.springframework.stereotype.Component;

@Component
public class CategoryValidator {

    public String validateAndNormalize(CategoryRequest request) {
        if (request == null) {
            throw new InvalidCategoryException("La requête de catégorie est vide");
        }

        String trimmedName = request.name() == null ? null : request.name().trim();

        if (trimmedName == null || trimmedName.isBlank()) {
            throw InvalidCategoryException.emptyName();
        }

        String normalizedSlug = request.slug() == null || request.slug().isBlank()
                ? slugify(trimmedName)
                : slugify(request.slug());

        if (normalizedSlug.isBlank()) {
            throw InvalidCategoryException.emptySlug();
        }

        if (!normalizedSlug.matches("^[a-z0-9-]+$")) {
            throw InvalidCategoryException.invalidSlug(normalizedSlug);
        }

        return normalizedSlug;
    }

    public void validateParent(Long parentId, CategoryRepositoryPort repository, Long currentCategoryId) {
        if (parentId == null) {
            return;
        }

        if (parentId.equals(currentCategoryId)) {
            throw InvalidCategoryException.circularReference();
        }

        Category parent = repository.findById(parentId)
                .orElseThrow(() -> CategoryNotFoundException.byId(parentId));

        if (currentCategoryId != null && isAncestor(parent, currentCategoryId)) {
            throw InvalidCategoryException.circularReference();
        }
    }

    public String slugify(String value) {
        if (value == null) {
            return "";
        }
        String normalized = java.text.Normalizer.normalize(value, java.text.Normalizer.Form.NFD);
        normalized = normalized.replaceAll("\\p{M}", "");
        return normalized.toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
    }

    private boolean isAncestor(Category candidateParent, Long currentCategoryId) {
        Category current = candidateParent;
        while (current != null) {
            if (current.getId().equals(currentCategoryId)) {
                return true;
            }
            current = current.getParent();
        }
        return false;
    }
}
