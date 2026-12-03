package com.reco.productrecommendation.modules.product.service;

import com.reco.productrecommendation.exceptions.ResourceNotFoundException;
import com.reco.productrecommendation.modules.product.dto.ProductSpecificationDTO;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.entity.ProductSpecification;
import com.reco.productrecommendation.modules.product.mapper.ProductSpecificationMapper;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.product.repository.ProductSpecificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class ProductSpecificationService {

    @Autowired
    private ProductSpecificationRepository productSpecificationRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductSpecificationMapper productSpecificationMapper;

    public ProductSpecificationDTO addSpecification(Long productId, String name, String value) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé avec l'ID: " + productId));

        ProductSpecification productSpec = new ProductSpecification(product, name, value);
        ProductSpecification savedSpec = productSpecificationRepository.save(productSpec);
        return productSpecificationMapper.toDTO(savedSpec);
    }

    public List<ProductSpecificationDTO> getSpecificationsByProduct(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé avec l'ID: " + productId));

        return productSpecificationRepository.findByProduct(product).stream()
                .map(productSpecificationMapper::toDTO)
                .collect(Collectors.toList());
    }

    public ProductSpecificationDTO getSpecificationById(Long id) {
        ProductSpecification productSpec = productSpecificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Spécification non trouvée avec l'ID: " + id));
        return productSpecificationMapper.toDTO(productSpec);
    }

    public ProductSpecificationDTO updateSpecification(Long id, String name, String value) {
        ProductSpecification productSpec = productSpecificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Spécification non trouvée avec l'ID: " + id));

        productSpec.setName(name);
        productSpec.setValue(value);
        ProductSpecification updatedSpec = productSpecificationRepository.save(productSpec);
        return productSpecificationMapper.toDTO(updatedSpec);
    }

    public void deleteSpecification(Long id) {
        ProductSpecification productSpec = productSpecificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Spécification non trouvée avec l'ID: " + id));
        productSpecificationRepository.delete(productSpec);
    }

    public void deleteAllSpecifications(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé avec l'ID: " + productId));

        productSpecificationRepository.deleteByProduct(product);
    }
}
