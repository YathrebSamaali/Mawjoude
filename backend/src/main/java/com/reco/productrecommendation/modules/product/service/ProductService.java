package com.reco.productrecommendation.modules.product.service;

import com.reco.productrecommendation.modules.category.entity.Category;
import com.reco.productrecommendation.modules.category.repository.CategoryRepository;
import com.reco.productrecommendation.modules.category.repository.CategoryRepositoryPort;
import com.reco.productrecommendation.modules.product.application.DeleteProductUseCase;
import com.reco.productrecommendation.modules.product.dto.ProductDetailDTO;
import com.reco.productrecommendation.modules.product.dto.ProductRequestDTO;
import com.reco.productrecommendation.modules.product.dto.ProductResponseDTO;
import com.reco.productrecommendation.modules.product.dto.ProductImageDTO;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.entity.ProductImage;
import com.reco.productrecommendation.modules.product.enums.BadgeType;
import com.reco.productrecommendation.modules.product.exception.ProductCategoryException;
import com.reco.productrecommendation.modules.product.exception.ProductNotFoundException;
import com.reco.productrecommendation.modules.product.exception.ProductStockException;
import com.reco.productrecommendation.modules.product.mapper.ProductMapper;
import com.reco.productrecommendation.modules.product.repository.ProductImageRepository;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.vendor.repository.VendorRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductMapper productMapper;
    private final CategoryRepositoryPort categoryRepository;
    private final ProductImageRepository productImageRepository;
    private final DeleteProductUseCase deleteProductUseCase;
    private final VendorRepository vendorRepository;

    public ProductService(ProductRepository productRepository,
                          ProductMapper productMapper,
                          CategoryRepositoryPort categoryRepository,
                          ProductImageRepository productImageRepository,
                          DeleteProductUseCase deleteProductUseCase,
                          VendorRepository vendorRepository) {
        this.productRepository = productRepository;
        this.productMapper = productMapper;
        this.categoryRepository = categoryRepository;
        this.productImageRepository = productImageRepository;
        this.deleteProductUseCase = deleteProductUseCase;
        this.vendorRepository = vendorRepository;
    }

    @Transactional(readOnly = true)
    public Page<ProductResponseDTO> getAllProducts(Pageable pageable) {
        return productRepository.findAll(pageable)
                .map(product -> productMapper.toResponseDTO(product, resolveImageUrls(product)));
    }

    @Transactional(readOnly = true)
    public ProductDetailDTO getProductById(Long id) {
        Product product = getProductOrThrow(id);
        return productMapper.toDetailDTO(product, resolveProductImages(product), resolveSpecifications(product));
    }

    public ProductResponseDTO createProduct(ProductRequestDTO productRequestDTO) {
        Product product = productMapper.toEntity(productRequestDTO);
        applyProductRequest(product, productRequestDTO);
        applyCategory(product, productRequestDTO.categoryId());
        Product savedProduct = productRepository.save(product);
        return productMapper.toResponseDTO(savedProduct, resolveImageUrls(savedProduct));
    }

    public ProductResponseDTO createProductForVendor(ProductRequestDTO productRequestDTO, Long vendorId) {
        Product product = productMapper.toEntity(productRequestDTO);
        applyProductRequest(product, productRequestDTO);
        applyCategory(product, productRequestDTO.categoryId());
        
        // Set vendor association
        if (vendorId != null) {
            com.reco.productrecommendation.modules.vendor.entity.Vendor vendor = 
                vendorRepository.findById(vendorId).orElse(null);
            product.setVendor(vendor);
        }
        
        Product savedProduct = productRepository.save(product);
        return productMapper.toResponseDTO(savedProduct, resolveImageUrls(savedProduct));
    }

    public ProductResponseDTO updateProduct(Long id, ProductRequestDTO productRequestDTO) {
        Product product = getProductOrThrow(id);
        applyProductRequest(product, productRequestDTO);
        applyCategory(product, productRequestDTO.categoryId());

        Product updatedProduct = productRepository.save(product);
        return productMapper.toResponseDTO(updatedProduct, resolveImageUrls(updatedProduct));
    }

    public void deleteProduct(Long id) {
        deleteProductUseCase.execute(id);
    }

    @Transactional(readOnly = true)
    public Page<ProductResponseDTO> searchByName(String name, Pageable pageable) {
        return productRepository.findByNameContainingIgnoreCase(name, pageable)
                .map(product -> productMapper.toResponseDTO(product, resolveImageUrls(product)));
    }

    @Transactional(readOnly = true)
    public Page<ProductResponseDTO> searchByBrand(String brand, Pageable pageable) {
        return productRepository.findByBrandContainingIgnoreCase(brand, pageable)
                .map(product -> productMapper.toResponseDTO(product, resolveImageUrls(product)));
    }

    @Transactional(readOnly = true)
    public Page<ProductResponseDTO> searchByCategory(String category, Pageable pageable) {
        if (category == null || category.isBlank()) {
            return productRepository.findAll(pageable).map(product -> productMapper.toResponseDTO(product, resolveImageUrls(product)));
        }

        String normalizedCategory = category.trim().toLowerCase(Locale.ROOT);

        Optional<Category> directCategory = categoryRepository.findBySlug(normalizedCategory);
        if (directCategory.isPresent()) {
            Category categoryEntity = directCategory.get();
            List<Long> categoryIds = collectCategoryIds(categoryEntity);
            return productRepository.findByCategoryEntityIdIn(categoryIds, pageable)
                    .map(product -> productMapper.toResponseDTO(product, resolveImageUrls(product)));
        }

        List<Category> matchingCategories = new ArrayList<>();
        categoryRepository.findAllActive().stream()
                .filter(candidate -> categoryMatches(candidate, normalizedCategory))
                .forEach(matchingCategories::add);

        if (matchingCategories.isEmpty()) {
            Page<Product> productsByCategory = productRepository.findByCategoryContainingIgnoreCase(category, pageable);
            if (productsByCategory == null) {
                return Page.empty();
            }
            return productsByCategory.map(productMapper::toResponseDTO);
        }

        List<Long> categoryIds = matchingCategories.stream()
                .flatMap(candidate -> collectCategoryIds(candidate).stream())
                .distinct()
                .toList();

        return productRepository.findByCategoryEntityIdIn(categoryIds, pageable)
                .map(product -> productMapper.toResponseDTO(product, resolveImageUrls(product)));
    }

    @Transactional(readOnly = true)
    public Page<ProductResponseDTO> searchByPriceRange(BigDecimal minPrice, BigDecimal maxPrice, Pageable pageable) {
        return productRepository.findByPriceBetween(minPrice, maxPrice, pageable)
                .map(product -> productMapper.toResponseDTO(product, resolveImageUrls(product)));
    }

    @Transactional(readOnly = true)
    public Page<ProductResponseDTO> getAvailableProducts(Pageable pageable) {
        return productRepository.findByIsAvailable(true, pageable)
                .map(product -> productMapper.toResponseDTO(product, resolveImageUrls(product)));
    }

    @Transactional(readOnly = true)
    public List<String> autocompleteProductNames(String query, int limit) {
        return productRepository.findByNameContainingIgnoreCase(query, Pageable.ofSize(limit)).stream()
                .map(Product::getName)
                .filter(Objects::nonNull)
                .distinct()
                .limit(limit)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<ProductResponseDTO> searchWithFilters(
            String name,
            String brand,
            String category,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean available,
            Boolean promotion,
            Float minRating,
            Pageable pageable) {
        String normalizedName = normalizeSearchText(name);
        String normalizedBrand = normalizeSearchText(brand);
        String normalizedCategory = normalizeSearchText(category);

        if (normalizedCategory == null) {
            return productRepository.findByFilters(normalizedName, normalizedBrand, null, minPrice, maxPrice, available, minRating, promotion, pageable)
                    .map(product -> productMapper.toResponseDTO(product, resolveImageUrls(product)));
        }

        String lowercasedCategory = normalizedCategory.toLowerCase(Locale.ROOT);
        List<Category> matchingCategories = new ArrayList<>();

        categoryRepository.findAllActive().stream()
                .filter(candidate -> categoryMatches(candidate, lowercasedCategory))
                .forEach(matchingCategories::add);

        if (matchingCategories.isEmpty()) {
            return productRepository.findByFilters(normalizedName, normalizedBrand, normalizedCategory, minPrice, maxPrice, available, minRating, promotion, pageable)
                    .map(productMapper::toResponseDTO);
        }

        List<Long> categoryIds = matchingCategories.stream()
                .flatMap(candidate -> collectCategoryIds(candidate).stream())
                .distinct()
                .toList();

        return productRepository.findByCategoryEntityIdInAndFilters(categoryIds, normalizedName, normalizedBrand, minPrice, maxPrice, available, minRating, promotion, pageable)
                .map(product -> productMapper.toResponseDTO(product, resolveImageUrls(product)));
    }

    public void decreaseStock(Long productId, int quantity) {
        Product product = getProductOrThrow(productId);

        if (quantity <= 0) {
            throw new ProductStockException("La quantité à diminuer doit être supérieure à 0");
        }

        if (product.getStock() < quantity) {
            throw new ProductStockException("Stock insuffisant pour le produit: " + product.getName());
        }

        product.setStock(product.getStock() - quantity);
        productRepository.save(product);
    }

    public void increaseStock(Long productId, int quantity) {
        Product product = getProductOrThrow(productId);

        if (quantity <= 0) {
            throw new ProductStockException("La quantité à augmenter doit être supérieure à 0");
        }

        product.setStock(product.getStock() + quantity);
        productRepository.save(product);
    }

    public ProductResponseDTO updateStockThresholds(Long productId, Integer minStock, Integer maxStock) {
        Product product = getProductOrThrow(productId);

        if (minStock != null) {
            product.setMinStock(minStock);
        }
        if (maxStock != null) {
            product.setMaxStock(maxStock);
        }

        Product updatedProduct = productRepository.save(product);
        return productMapper.toResponseDTO(updatedProduct, resolveImageUrls(updatedProduct));
    }

    public ProductResponseDTO toggleProductActive(Long productId) {
        Product product = getProductOrThrow(productId);
        product.setIsAvailable(!product.getIsAvailable());
        Product savedProduct = productRepository.save(product);
        return productMapper.toResponseDTO(savedProduct, resolveImageUrls(savedProduct));
    }

    @Transactional(readOnly = true)
    public boolean hasStock(Long productId) {
        return getProductOrThrow(productId).hasStock();
    }

    @Transactional(readOnly = true)
    public int getAvailableStock(Long productId) {
        return getProductOrThrow(productId).getStock();
    }

    public void updateRating(Long productId, Float ratingAvg, Integer ratingCount) {
        Product product = getProductOrThrow(productId);
        product.setRatingAvg(ratingAvg);
        product.setRatingCount(ratingCount);
        productRepository.save(product);
    }

    public void updatePopularityScore(Long productId, Float score) {
        Product product = getProductOrThrow(productId);
        product.setPopularityScore(score);
        productRepository.save(product);
    }

    private Product getProductOrThrow(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));
    }

    private List<String> resolveImageUrls(Product product) {
        if (product == null) {
            return List.of();
        }

        List<String> imageUrls = new ArrayList<>();
        if (product.getThumbnailUrl() != null) {
            imageUrls.add(product.getThumbnailUrl());
        }
        if (product.getImages() != null) {
            imageUrls.addAll(product.getImages().stream().filter(Objects::nonNull).toList());
        }

        if (product.getId() != null) {
            imageUrls.addAll(productImageRepository.findByProduct_Id(product.getId()).stream()
                    .map(ProductImage::getImageUrl)
                    .filter(Objects::nonNull)
                    .toList());
        }

        return imageUrls.stream().distinct().toList();
    }

    private List<ProductImageDTO> resolveProductImages(Product product) {
        if (product == null) {
            return List.of();
        }

        List<ProductImageDTO> images = new ArrayList<>();
        if (product.getId() != null) {
            images.addAll(productImageRepository.findByProduct_Id(product.getId()).stream()
                    .map(image -> new ProductImageDTO(
                            image.getId(),
                            product.getId(),
                            image.getImageUrl(),
                            image.getIsPrimary()))
                    .toList());
        }

        if (images.isEmpty() && product.getThumbnailUrl() != null) {
            images.add(new ProductImageDTO(null, product.getId(), product.getThumbnailUrl(), true));
        }

        if (product.getImages() != null) {
            images.addAll(product.getImages().stream()
                    .filter(Objects::nonNull)
                    .map(imageUrl -> new ProductImageDTO(null, product.getId(), imageUrl, false))
                    .toList());
        }

        return images;
    }

    private List<com.reco.productrecommendation.modules.product.dto.ProductSpecificationDTO> resolveSpecifications(Product product) {
        if (product == null) {
            return List.of();
        }

        if (product.getSpecifications() == null) {
            return List.of();
        }

        return product.getSpecifications().stream()
                .filter(Objects::nonNull)
                .map(spec -> new com.reco.productrecommendation.modules.product.dto.ProductSpecificationDTO(null, product.getId(), spec, null))
                .toList();
    }

    private void applyProductRequest(Product product, ProductRequestDTO productRequestDTO) {
        if (productRequestDTO == null) {
            return;
        }

        if (productRequestDTO.name() != null) {
            product.setName(productRequestDTO.name());
        }
        if (productRequestDTO.brand() != null) {
            product.setBrand(productRequestDTO.brand());
        }
        if (productRequestDTO.price() != null) {
            product.setPrice(productRequestDTO.price());
        }
        if (productRequestDTO.description() != null) {
            product.setDescription(productRequestDTO.description());
        }
        if (productRequestDTO.shortDescription() != null) {
            product.setShortDescription(productRequestDTO.shortDescription());
        }
        if (productRequestDTO.category() != null) {
            product.setCategory(productRequestDTO.category());
        }
        if (productRequestDTO.slug() != null || product.getSlug() == null) {
            product.setSlug(resolveSlug(productRequestDTO, product));
        }
        if (productRequestDTO.sku() != null || product.getSku() == null) {
            product.setSku(resolveSku(productRequestDTO, product));
        }
        if (productRequestDTO.stock() != null) {
            product.setStock(productRequestDTO.stock());
        }
        if (productRequestDTO.minStock() != null) {
            product.setMinStock(productRequestDTO.minStock());
        }
        if (productRequestDTO.maxStock() != null) {
            product.setMaxStock(productRequestDTO.maxStock());
        }
        if (productRequestDTO.thumbnailUrl() != null) {
            product.setThumbnailUrl(productRequestDTO.thumbnailUrl());
        }
        if (productRequestDTO.specifications() != null) {
            product.setSpecifications(productRequestDTO.specifications());
        }
        if (productRequestDTO.images() != null) {
            product.setImages(productRequestDTO.images());
        }
        if (productRequestDTO.tags() != null) {
            product.setTags(productRequestDTO.tags());
        }
        if (productRequestDTO.isAvailable() != null) {
            product.setIsAvailable(Boolean.TRUE.equals(productRequestDTO.isAvailable()));
        }
        if (productRequestDTO.badge() != null) {
            product.setBadge(productRequestDTO.badge());
        }

        // Set badge color based on badge type only when no explicit admin color is provided.
        // This preserves the custom badge color configured in the Back Office.
        String badge = product.getBadge();
        String currentBadgeColor = product.getBadgeColor();
        if (badge != null && !badge.isBlank()) {
            if (currentBadgeColor == null || currentBadgeColor.isBlank()) {
                // Check if badge contains percentage (e.g., "-20%")
                if (badge.contains("%")) {
                    product.setBadgeColor("#FF6B6B"); // Red for promotions
                } else {
                    BadgeType badgeType = BadgeType.fromDisplayName(badge);
                    product.setBadgeColor(badgeType.getColorHex());
                }
            }
        } else {
            product.setBadgeColor(null);
        }
    }

    private String resolveSlug(ProductRequestDTO productRequestDTO, Product product) {
        String candidate = productRequestDTO.slug();
        if (candidate == null || candidate.isBlank()) {
            candidate = product.getName();
        }
        return normalizeSlug(candidate);
    }

    private String resolveSku(ProductRequestDTO productRequestDTO, Product product) {
        String candidate = productRequestDTO.sku();
        if (candidate == null || candidate.isBlank()) {
            candidate = product.getName();
        }
        return normalizeSku(candidate);
    }

    private String normalizeSlug(String value) {
        if (value == null || value.isBlank()) {
            return "product";
        }
        String normalized = Normalizer.normalize(value, Normalizer.Form.NFKD)
                .replaceAll("\\p{M}", "")
                .replaceAll("[^a-zA-Z0-9]+", "-")
                .replaceAll("^-+|-+$", "")
                .toLowerCase(Locale.ROOT);
        return normalized;
    }

    private String normalizeSku(String value) {
        if (value == null || value.isBlank()) {
            return "SKU-PRODUCT";
        }
        String normalized = normalizeSlug(value).toUpperCase(Locale.ROOT);
        if (normalized.isBlank()) {
            return "SKU-PRODUCT";
        }
        return normalized.startsWith("SKU-") ? normalized : "SKU-" + normalized;
    }

    private void applyCategory(Product product, Long categoryId) {
        if (categoryId != null) {
            Category category = categoryRepository.findById(categoryId)
                    .orElseThrow(() -> new ProductCategoryException("Catégorie non trouvée avec l'ID: " + categoryId));
            product.setCategoryEntity(category);
            product.setCategory(category.getName());
            return;
        }

        String categoryName = product.getCategory();
        if (categoryName != null && !categoryName.isBlank()) {
            Category matchingCategory = categoryRepository.findAllActive().stream()
                    .filter(candidate -> categoryMatches(candidate, categoryName))
                    .findFirst()
                    .orElse(null);
            if (matchingCategory != null) {
                product.setCategoryEntity(matchingCategory);
                product.setCategory(matchingCategory.getName());
                return;
            }
        }

        if (product.getCategoryEntity() != null) {
            return;
        }

        product.setCategoryEntity(null);
    }

    private List<Long> collectCategoryIds(Category category) {
        if (category == null || category.getId() == null) {
            return List.of();
        }

        List<Long> ids = new ArrayList<>();
        ids.add(category.getId());

        if (category.getChildren() != null && !category.getChildren().isEmpty()) {
            for (Category child : category.getChildren()) {
                if (Boolean.TRUE.equals(child.getIsActive())) {
                    ids.addAll(collectCategoryIds(child));
                }
            }
        }

        return ids.stream().distinct().toList();
    }

    private boolean categoryMatches(Category category, String categoryName) {
        if (category == null) {
            return false;
        }

        String normalizedInput = categoryName.trim().toLowerCase(Locale.ROOT);
        String normalizedCategoryName = category.getName() != null ? category.getName().trim().toLowerCase(Locale.ROOT) : "";
        String normalizedCategorySlug = category.getSlug() != null ? category.getSlug().trim().toLowerCase(Locale.ROOT) : "";

        return normalizedCategoryName.equals(normalizedInput) || normalizedCategorySlug.equals(normalizedInput);
    }

    private String normalizeSearchText(String value) {
        if (value == null) {
            return null;
        }

        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    @Transactional(readOnly = true)
    public Page<ProductResponseDTO> getProductsByCategoryId(Long categoryId, String name, String brand,
                                                             BigDecimal minPrice, BigDecimal maxPrice,
                                                             Boolean available, Boolean promotion, Float minRating,
                                                             Pageable pageable) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ProductCategoryException("Category not found with id: " + categoryId));

        if (!Boolean.TRUE.equals(category.getIsActive())) {
            throw new ProductCategoryException("Category is not active: " + categoryId);
        }

        // If category has children (is a parent category), include products from all subcategories
        if (category.getChildren() != null && !category.getChildren().isEmpty()) {
            List<Long> categoryIds = new ArrayList<>();
            categoryIds.add(categoryId);
            for (Category child : category.getChildren()) {
                if (Boolean.TRUE.equals(child.getIsActive())) {
                    categoryIds.add(child.getId());
                }
            }
            return productRepository.findByCategoryEntityIdInAndFilters(categoryIds, name, brand, minPrice, maxPrice, available, minRating, promotion, pageable)
                    .map(product -> productMapper.toResponseDTO(product, resolveImageUrls(product)));
        }

        // If category is a subcategory (has no children), get only its products with filters
        return productRepository.findByCategoryEntityIdInAndFilters(List.of(categoryId), name, brand, minPrice, maxPrice, available, minRating, promotion, pageable)
                .map(product -> productMapper.toResponseDTO(product, resolveImageUrls(product)));
    }

    @Transactional(readOnly = true)
    public Page<ProductResponseDTO> getProductsByVendorId(Long vendorId, Pageable pageable) {
        return productRepository.findByVendorId(vendorId, pageable)
                .map(product -> productMapper.toResponseDTO(product, resolveImageUrls(product)));
    }

    public Product getProductEntityById(Long id) {
        return getProductOrThrow(id);
    }

    public List<ProductImageDTO> getProductImages(Long productId) {
        Product product = getProductOrThrow(productId);
        return resolveProductImages(product);
    }

    public ProductImageDTO addProductImage(Long productId, String imageUrl, boolean isPrimary) {
        Product product = getProductOrThrow(productId);
        ProductImage productImage = new ProductImage(product, imageUrl, isPrimary);
        ProductImage savedImage = productImageRepository.save(productImage);
        return new ProductImageDTO(savedImage.getId(), productId, imageUrl, isPrimary);
    }

    public ProductImageDTO updateProductImage(Long imageId, String imageUrl, boolean isPrimary) {
        ProductImage productImage = productImageRepository.findById(imageId)
                .orElseThrow(() -> new ProductNotFoundException("Image non trouvée avec l'ID: " + imageId));
        productImage.setImageUrl(imageUrl);
        productImage.setIsPrimary(isPrimary);
        ProductImage updatedImage = productImageRepository.save(productImage);
        return new ProductImageDTO(updatedImage.getId(), updatedImage.getProduct().getId(), imageUrl, isPrimary);
    }

    public void deleteProductImage(Long imageId) {
        ProductImage productImage = productImageRepository.findById(imageId)
                .orElseThrow(() -> new ProductNotFoundException("Image non trouvée avec l'ID: " + imageId));
        productImageRepository.delete(productImage);
    }
}
