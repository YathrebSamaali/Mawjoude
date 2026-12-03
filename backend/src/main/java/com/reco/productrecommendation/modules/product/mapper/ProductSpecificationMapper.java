package com.reco.productrecommendation.modules.product.mapper;

import com.reco.productrecommendation.modules.product.dto.ProductSpecificationDTO;
import com.reco.productrecommendation.modules.product.entity.ProductSpecification;
import org.springframework.stereotype.Component;

@Component
public class ProductSpecificationMapper {

    public ProductSpecificationDTO toDTO(ProductSpecification spec) {
        if (spec == null) {
            return null;
        }

        return new ProductSpecificationDTO(
                spec.getId(),
                spec.getProduct() != null ? spec.getProduct().getId() : null,
                spec.getSpecKey(),
                spec.getSpecValue()
        );
    }

    public ProductSpecification toEntity(ProductSpecificationDTO dto) {
        if (dto == null) {
            return null;
        }

        ProductSpecification spec = new ProductSpecification();
        spec.setId(dto.id());
        spec.setSpecKey(dto.specKey());
        spec.setSpecValue(dto.specValue());

        return spec;
    }
}
