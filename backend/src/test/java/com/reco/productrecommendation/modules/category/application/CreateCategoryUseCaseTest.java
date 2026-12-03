package com.reco.productrecommendation.modules.category.application;

import com.reco.productrecommendation.modules.category.dto.CategoryRequest;
import com.reco.productrecommendation.modules.category.exception.DuplicateCategoryException;
import com.reco.productrecommendation.modules.category.mapper.CategoryMapper;
import com.reco.productrecommendation.modules.category.repository.CategoryRepositoryPort;
import com.reco.productrecommendation.modules.category.validation.CategoryValidator;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CreateCategoryUseCaseTest {

    @Mock
    private CategoryRepositoryPort categoryRepository;

    @Mock
    private CategoryMapper categoryMapper;

    @Mock
    private CategoryValidator categoryValidator;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    @InjectMocks
    private CreateCategoryUseCase createCategoryUseCase;

    @Test
    void shouldRejectDuplicateCategoryNameIgnoringCaseAndWhitespace() {
        CategoryRequest request = new CategoryRequest(" Électronique ", "Electronique", "", null, null, true, 0, List.of());

        when(categoryValidator.validateAndNormalize(request)).thenReturn("electronique");
        when(categoryRepository.existsBySlugIgnoreCase(anyString())).thenReturn(false);
        when(categoryRepository.existsByNameIgnoreCase(anyString())).thenReturn(true);

        assertThrows(DuplicateCategoryException.class, () -> createCategoryUseCase.execute(request));

        verify(categoryRepository, never()).save(any());
    }
}
