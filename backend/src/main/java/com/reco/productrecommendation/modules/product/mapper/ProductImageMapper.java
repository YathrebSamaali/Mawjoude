package com.reco.productrecommendation.modules.product.mapper;

import com.reco.productrecommendation.modules.product.dto.ProductImageDTO;
import com.reco.productrecommendation.modules.product.entity.ProductImage;
import org.springframework.stereotype.Component;

@Component
public class ProductImageMapper {

    public ProductImageDTO toDTO(ProductImage productImage) {
        if (productImage == null) {
            return null;
        }

        return new ProductImageDTO(
                productImage.getId(),
                productImage.getProduct() != null ? productImage.getProduct().getId() : null,
                productImage.getImageUrl(),
                productImage.getIsPrimary()
        );
    }

    public ProductImage toEntity(ProductImageDTO dto) {
        if (dto == null) {
            return null;
        }

        ProductImage productImage = new ProductImage();
        productImage.setId(dto.id());
        productImage.setImageUrl(dto.imageUrl());
        productImage.setIsPrimary(dto.isPrimary());

        return productImage;
    }
}
