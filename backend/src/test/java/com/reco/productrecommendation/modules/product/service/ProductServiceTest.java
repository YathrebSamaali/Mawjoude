package com.reco.productrecommendation.modules.product.service;

import com.reco.productrecommendation.modules.category.entity.Category;
import com.reco.productrecommendation.modules.category.repository.CategoryRepository;
import com.reco.productrecommendation.modules.product.dto.ProductDetailDTO;
import com.reco.productrecommendation.modules.product.dto.ProductImageDTO;
import com.reco.productrecommendation.modules.product.dto.ProductRequestDTO;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.entity.ProductImage;
import com.reco.productrecommendation.modules.product.exception.ProductStockException;
import com.reco.productrecommendation.modules.product.mapper.ProductMapper;
import com.reco.productrecommendation.modules.product.repository.ProductImageRepository;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyFloat;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ProductImageRepository productImageRepository;

    @Mock
    private ProductMapper productMapper;

    @InjectMocks
    private ProductService productService;

    @Test
    void getProductById_shouldExposeImagesStoredInProductImagesTable() {
        Product product = new Product();
        product.setId(7L);
        product.setName("Phone X");

        ProductImage storedImage = new ProductImage();
        storedImage.setId(11L);
        storedImage.setProduct(product);
        storedImage.setImageUrl("/uploads/products/7.jpg");
        storedImage.setIsPrimary(true);

        when(productRepository.findById(7L)).thenReturn(Optional.of(product));
        when(productImageRepository.findByProduct_Id(7L)).thenReturn(List.of(storedImage));
        when(productMapper.toDetailDTO(eq(product), anyList(), anyList())).thenReturn(new ProductDetailDTO(
                7L,                          // id
                "Phone X",                   // name
                null,                        // brand
                null,                        // price
                null,                        // description
                null,                        // shortDescription
                null,                        // detailedDescription
                null,                        // stock
                null,                        // minStock
                null,                        // maxStock
                true,                        // isAvailable
                null,                        // categoryId
                null,                        // category
                List.of(),                   // images
                List.of(),                   // specifications
                List.of(),                   // tags
                null,                        // thumbnailUrl
                null,                        // ratingAvg
                null,                        // ratingCount
                null,                        // popularityScore
                null,                        // slug
                null,                        // sku
                null,                        // createdAt
                null,                        // updatedAt
                null,                        // badge
                null,                        // badgeColor
                null,                        // vendorId
                null                         // vendorName
        ));

        productService.getProductById(7L);

        ArgumentCaptor<List<ProductImageDTO>> imagesCaptor = ArgumentCaptor.forClass(List.class);
        verify(productMapper).toDetailDTO(eq(product), imagesCaptor.capture(), anyList());

        List<ProductImageDTO> mappedImages = imagesCaptor.getValue();
        assertEquals(1, mappedImages.size());
        assertEquals("/uploads/products/7.jpg", mappedImages.get(0).imageUrl());
    }

    @Test
    void createProduct_shouldGenerateSlugAndSkuWhenMissing() {
        ProductRequestDTO request = new ProductRequestDTO(
                "Phone X",
                "BrandY",
                new BigDecimal("599.99"),
                "A premium phone",
                "Compact flagship",
                null,
                List.of("6.7 inches", "128 GB"),
                List.of("https://cdn.example.com/phone.jpg"),
                12L,
                "Electronics",
                null,
                null,
                20,
                5,
                100,
                "https://cdn.example.com/thumb.jpg",
                true,
                List.of("flagship", "mobile"),
                null,
                null
        );

        when(productMapper.toEntity(request)).thenAnswer(invocation -> {
            Product product = new Product();
            product.setName(request.name());
            product.setBrand(request.brand());
            product.setPrice(request.price());
            product.setDescription(request.description());
            product.setShortDescription(request.shortDescription());
            product.setCategory(request.category());
            return product;
        });
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        productService.createProduct(request);

        ArgumentCaptor<Product> productCaptor = ArgumentCaptor.forClass(Product.class);
        verify(productRepository).save(productCaptor.capture());

        Product savedProduct = productCaptor.getValue();
        assertEquals("phone-x", savedProduct.getSlug());
        assertEquals("SKU-PHONE-X", savedProduct.getSku());
    }

    @Test
    void createProduct_shouldPersistCatalogMetadataAndTags() {
        ProductRequestDTO request = new ProductRequestDTO(
                "Phone X",
                "BrandY",
                new BigDecimal("599.99"),
                "A premium phone",
                "Compact flagship",
                null,
                List.of("6.7 inches", "128 GB"),
                List.of("https://cdn.example.com/phone.jpg"),
                12L,
                "Electronics",
                "phone-x",
                "SKU-100",
                20,
                5,
                100,
                "https://cdn.example.com/thumb.jpg",
                true,
                List.of("flagship", "mobile"),
                null,
                null
        );

        Category category = new Category();
        category.setId(12L);
        category.setName("Electronics");

        when(((org.springframework.data.jpa.repository.JpaRepository<Category, Long>) categoryRepository).findById(12L))
                .thenReturn(Optional.of(category));
        when(productMapper.toEntity(request)).thenAnswer(invocation -> {
            Product product = new Product();
            product.setSpecifications(request.specifications());
            product.setImages(request.images());
            product.setTags(request.tags());
            product.setCategory(request.category());
            return product;
        });
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        productService.createProduct(request);

        ArgumentCaptor<Product> productCaptor = ArgumentCaptor.forClass(Product.class);
        verify(productRepository).save(productCaptor.capture());

        Product savedProduct = productCaptor.getValue();
        assertEquals(List.of("flagship", "mobile"), savedProduct.getTags());
        assertEquals(List.of("6.7 inches", "128 GB"), savedProduct.getSpecifications());
        assertEquals(List.of("https://cdn.example.com/phone.jpg"), savedProduct.getImages());
        assertEquals("Electronics", savedProduct.getCategory());
        assertEquals(12L, savedProduct.getCategoryEntity().getId());
    }

    @Test
    void createProduct_shouldFallbackToCategoryNameWhenCategoryIdIsMissing() {
        ProductRequestDTO request = new ProductRequestDTO(
                "Phone X",
                "BrandY",
                new BigDecimal("599.99"),
                "A premium phone",
                "Compact flagship",
                null,
                List.of("6.7 inches", "128 GB"),
                List.of("https://cdn.example.com/phone.jpg"),
                10L,
                "Electronics",
                "phone-x",
                "SKU-100",
                20,
                5,
                100,
                "https://cdn.example.com/thumb.jpg",
                true,
                List.of("flagship", "mobile"),
                null,
                null
        );

        Category category = new Category();
        category.setId(12L);
        category.setName("Electronics");

        when(((org.springframework.data.jpa.repository.JpaRepository<Category, Long>) categoryRepository).findById(10L))
                .thenReturn(Optional.empty());
        when(categoryRepository.findAllActive()).thenReturn(List.of(category));
        when(productMapper.toEntity(request)).thenAnswer(invocation -> {
            Product product = new Product();
            product.setSpecifications(request.specifications());
            product.setImages(request.images());
            product.setTags(request.tags());
            product.setCategory(request.category());
            return product;
        });
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        productService.createProduct(request);

        ArgumentCaptor<Product> productCaptor = ArgumentCaptor.forClass(Product.class);
        verify(productRepository).save(productCaptor.capture());

        Product savedProduct = productCaptor.getValue();
        assertEquals("Electronics", savedProduct.getCategory());
        assertEquals(12L, savedProduct.getCategoryEntity().getId());
    }

    @Test
    void updateProduct_shouldFallbackToMatchingCategoryNameWhenCategoryIdIsMissing() {
        Product existingProduct = new Product();
        existingProduct.setName("Phone X");
        existingProduct.setCategory("Old Category");

        ProductRequestDTO request = new ProductRequestDTO(
                "Phone X",
                "BrandY",
                new BigDecimal("599.99"),
                "A premium phone",
                "Compact flagship",
                null,
                List.of("6.7 inches", "128 GB"),
                List.of("https://cdn.example.com/phone.jpg"),
                999L,
                "Electronics",
                "phone-x",
                "SKU-100",
                20,
                5,
                100,
                "https://cdn.example.com/thumb.jpg",
                true,
                List.of("flagship", "mobile"),
                null,
                null
        );

        Category category = new Category();
        category.setId(12L);
        category.setName("Electronics");

        when(productRepository.findById(1L)).thenReturn(Optional.of(existingProduct));
        when(((org.springframework.data.jpa.repository.JpaRepository<Category, Long>) categoryRepository).findById(999L)).thenReturn(Optional.empty());
        when(categoryRepository.findAllActive()).thenReturn(List.of(category));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        productService.updateProduct(1L, request);

        ArgumentCaptor<Product> productCaptor = ArgumentCaptor.forClass(Product.class);
        verify(productRepository).save(productCaptor.capture());

        Product savedProduct = productCaptor.getValue();
        assertEquals("Electronics", savedProduct.getCategory());
        assertEquals(12L, savedProduct.getCategoryEntity().getId());
    }

    @Test
    void searchByCategory_shouldResolveCategoryBySlugAndQueryMatchingCategoryHierarchy() {
        Category category = new Category();
        category.setId(10L);
        category.setName("Cheveux");
        category.setSlug("cheveux");

        when(categoryRepository.findBySlug("cheveux")).thenReturn(Optional.of(category));
        when(productRepository.findByCategoryEntityIdIn(anyList(), any(Pageable.class))).thenReturn(Page.empty());

        productService.searchByCategory("cheveux", Pageable.unpaged());

        verify(productRepository).findByCategoryEntityIdIn(anyList(), any(Pageable.class));
    }

    @Test
    void searchWithFilters_shouldUseCategoryEntityFilterWhenCategoryMatches() {
        Category category = new Category();
        category.setId(10L);
        category.setName("Cheveux");
        category.setSlug("cheveux");

        when(categoryRepository.findAllActive()).thenReturn(List.of(category));
        when(productRepository.findByCategoryEntityIdInAndFilters(anyList(), anyString(), anyString(), any(), any(), anyBoolean(), anyFloat(), anyBoolean(), any(Pageable.class)))
                .thenReturn(Page.empty());

        productService.searchWithFilters(null, null, "cheveux", null, null, true, false, 0.0f, Pageable.unpaged());

        verify(productRepository).findByCategoryEntityIdInAndFilters(anyList(), anyString(), anyString(), any(), any(), anyBoolean(), anyFloat(), anyBoolean(), any(Pageable.class));
    }

    @Test
    void searchWithFilters_shouldIncludeAllDescendantCategoryIdsForParentCategories() {
        Category parent = new Category();
        parent.setId(10L);
        parent.setName("Électronique");
        parent.setSlug("electronique");
        parent.setIsActive(true);

        Category child = new Category();
        child.setId(11L);
        child.setName("Téléphones");
        child.setSlug("telephones");
        child.setIsActive(true);
        child.setParent(parent);

        Category grandChild = new Category();
        grandChild.setId(12L);
        grandChild.setName("iPhone");
        grandChild.setSlug("iphone");
        grandChild.setIsActive(true);
        grandChild.setParent(child);

        parent.setChildren(List.of(child));
        child.setChildren(List.of(grandChild));

        when(categoryRepository.findAllActive()).thenReturn(List.of(parent));
        when(productRepository.findByCategoryEntityIdInAndFilters(anyList(), anyString(), anyString(), any(), any(), anyBoolean(), anyFloat(), anyBoolean(), any(Pageable.class)))
                .thenReturn(Page.empty());

        productService.searchWithFilters(null, null, "electronique", null, null, null, false, 0.0f, Pageable.unpaged());

        ArgumentCaptor<List<Long>> idsCaptor = ArgumentCaptor.forClass(List.class);
        verify(productRepository).findByCategoryEntityIdInAndFilters(idsCaptor.capture(), anyString(), anyString(), any(), any(), anyBoolean(), anyFloat(), anyBoolean(), any(Pageable.class));

        assertEquals(List.of(10L, 11L, 12L), idsCaptor.getValue());
    }

    @Test
    void searchWithFilters_shouldTrimAndNormalizeSearchValuesBeforeQuerying() {
        when(productRepository.findByFilters(anyString(), anyString(), isNull(), any(), any(), anyBoolean(), anyFloat(), anyBoolean(), any(Pageable.class)))
                .thenReturn(Page.empty());

        productService.searchWithFilters("  phone  ", "  samsung  ", "   ", null, null, null, false, 0.0f, Pageable.unpaged());

        verify(productRepository).findByFilters(eq("phone"), eq("samsung"), eq(null), any(), any(), anyBoolean(), eq(0.0f), anyBoolean(), any(Pageable.class));
    }

    @Test
    void decreaseStock_shouldRejectNonPositiveQuantity() {
        Product product = new Product();
        product.setStock(5);

        when(productRepository.findById(1L)).thenReturn(Optional.of(product));

        assertThrows(ProductStockException.class, () -> productService.decreaseStock(1L, 0));
    }
}
