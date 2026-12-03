package com.reco.productrecommendation.modules.product.mapper;

import com.reco.productrecommendation.modules.pricing.service.PriceCalculationService;
import com.reco.productrecommendation.modules.product.dto.ProductDetailDTO;
import com.reco.productrecommendation.modules.product.dto.ProductImageDTO;
import com.reco.productrecommendation.modules.product.dto.ProductRequestDTO;
import com.reco.productrecommendation.modules.product.dto.ProductResponseDTO;
import com.reco.productrecommendation.modules.product.dto.ProductSpecificationDTO;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.service.ProductBadgeService;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class ProductMapper {

    private final PriceCalculationService priceCalculationService;
    private final ProductBadgeService productBadgeService;

    public ProductMapper(PriceCalculationService priceCalculationService, ProductBadgeService productBadgeService) {
        this.priceCalculationService = priceCalculationService;
        this.productBadgeService = productBadgeService;
    }

    public ProductResponseDTO toResponseDTO(Product product) {
        return toResponseDTO(product, product != null && product.getImages() != null ? new ArrayList<>(product.getImages()) : Collections.emptyList());
    }

    public ProductResponseDTO toResponseDTO(Product product, List<String> imageUrls) {
        if (product == null) {
            return null;
        }

        BigDecimal calculatedPrice = priceCalculationService.calculateProductPrice(product);

        return new ProductResponseDTO(
                product.getId(),
                product.getName(),
                product.getBrand(),
                product.getPrice(),
                product.getDescription(),
                product.getDetailedDescription(),
                product.getSpecifications() != null ? new ArrayList<>(product.getSpecifications()) : Collections.emptyList(),
                imageUrls != null ? new ArrayList<>(imageUrls) : Collections.emptyList(),
                product.getTags() != null ? new ArrayList<>(product.getTags()) : Collections.emptyList(),
                product.getCategoryEntity() != null ? product.getCategoryEntity().getId() : null,
                product.getCategory(),
                product.getThumbnailUrl(),
                calculatedPrice,
                product.getStock(),
                product.getMinStock(),
                product.getMaxStock(),
                product.getStockStatus(),
                product.getRatingAvg(),
                product.getRatingCount(),
                product.getPopularityScore(),
                product.getSlug(),
                product.getSku(),
                Boolean.TRUE.equals(product.getIsAvailable()),
                product.getBadge(),
                product.getBadgeColor(),
                productBadgeService.getActiveBadges(product)
        );
    }

    public ProductDetailDTO toDetailDTO(Product product) {
        return toDetailDTO(product,
                product.getImages() != null
                        ? product.getImages().stream()
                        .map(image -> new ProductImageDTO(null, product.getId(), image, false))
                        .collect(Collectors.toList())
                        : Collections.emptyList(),
                product.getSpecifications() != null
                        ? product.getSpecifications().stream()
                        .map(spec -> new ProductSpecificationDTO(null, product.getId(), spec, null))
                        .collect(Collectors.toList())
                        : Collections.emptyList());
    }

    public ProductDetailDTO toDetailDTO(Product product,
                                        List<ProductImageDTO> images,
                                        List<ProductSpecificationDTO> specifications) {
        if (product == null) {
            return null;
        }

        Long vendorId = null;
        String vendorName = null;
        if (product.getVendor() != null) {
            vendorId = product.getVendor().getId();
            vendorName = product.getVendor().getBusinessName();
        }

        return new ProductDetailDTO(
                product.getId(),
                product.getName(),
                product.getBrand(),
                product.getPrice(),
                product.getDescription(),
                product.getShortDescription(),
                product.getDetailedDescription(),
                product.getStock(),
                product.getMinStock(),
                product.getMaxStock(),
                product.getIsAvailable(),
                product.getCategoryEntity() != null ? product.getCategoryEntity().getId() : null,
                product.getCategory(),
                images,
                specifications,
                product.getTags() != null ? new ArrayList<>(product.getTags()) : Collections.emptyList(),
                product.getThumbnailUrl(),
                product.getRatingAvg(),
                product.getRatingCount(),
                product.getPopularityScore(),
                product.getSlug(),
                product.getSku(),
                product.getCreatedAt(),
                product.getUpdatedAt(),
                product.getBadge(),
                product.getBadgeColor(),
                vendorId,
                vendorName
        );
    }

    public Product toEntity(ProductRequestDTO dto) {
        if (dto == null) {
            return null;
        }

        Product product = new Product();
        product.setName(dto.name());
        product.setBrand(dto.brand());
        product.setPrice(dto.price());
        product.setDescription(dto.description());
        product.setShortDescription(dto.shortDescription());
        product.setDetailedDescription(dto.detailedDescription());
        product.setCategory(dto.category());
        product.setSlug(dto.slug());
        product.setSku(dto.sku());
        product.setStock(dto.stock() != null ? dto.stock() : 0);
        product.setMinStock(dto.minStock() != null ? dto.minStock() : 5);
        product.setMaxStock(dto.maxStock() != null ? dto.maxStock() : 100);
        product.setThumbnailUrl(dto.thumbnailUrl());
        product.setSpecifications(dto.specifications());
        product.setImages(dto.images());
        product.setTags(dto.tags());
        product.setIsAvailable(dto.isAvailable() == null || Boolean.TRUE.equals(dto.isAvailable()));
        product.setBadge(dto.badge());
        product.setBadgeColor(dto.badgeColor());

        return product;
    }

    public Product toEntity(ProductDetailDTO dto) {
        if (dto == null) {
            return null;
        }

        Product product = new Product();
        product.setId(dto.id());
        product.setName(dto.name());
        product.setBrand(dto.brand());
        product.setPrice(dto.price());
        product.setDescription(dto.description());
        product.setShortDescription(dto.shortDescription());
        product.setStock(dto.stock() != null ? dto.stock() : 0);
        product.setCategory(dto.category());
        product.setSlug(dto.slug());
        product.setSku(dto.sku());
        product.setRatingAvg(dto.ratingAvg());
        product.setRatingCount(dto.ratingCount());
        product.setPopularityScore(dto.popularityScore());
        product.setIsAvailable(Boolean.TRUE.equals(dto.isAvailable()));
        product.setThumbnailUrl(dto.thumbnailUrl());
        product.setTags(dto.tags());
        product.setCreatedAt(dto.createdAt());

        return product;
    }
}
