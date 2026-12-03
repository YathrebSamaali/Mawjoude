package com.reco.productrecommendation.modules.product.service;

import com.reco.productrecommendation.exceptions.ResourceNotFoundException;
import com.reco.productrecommendation.modules.product.dto.ProductImageDTO;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.entity.ProductImage;
import com.reco.productrecommendation.modules.product.mapper.ProductImageMapper;
import com.reco.productrecommendation.modules.product.repository.ProductImageRepository;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import com.reco.productrecommendation.modules.product.service.FileStorageService;
import java.io.IOException;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class ProductImageService {

    @Autowired
    private ProductImageRepository productImageRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductImageMapper productImageMapper;

        @Autowired
        private FileStorageService fileStorageService;

    public ProductImageDTO addImage(Long productId, String imageUrl, boolean isPrimary) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé avec l'ID: " + productId));

        ProductImage productImage = new ProductImage(product, imageUrl, isPrimary);
        ProductImage savedImage = productImageRepository.save(productImage);
        
        // Automatically update product thumbnailUrl when a primary image is set
        if (isPrimary) {
            product.setThumbnailUrl(imageUrl);
            productRepository.save(product);
        }
        
        return productImageMapper.toDTO(savedImage);
    }

        public ProductImageDTO addImageFile(Long productId, MultipartFile file, boolean isPrimary) throws IOException {
                String storedPath = fileStorageService.storeProductImage(file, productId);
                // storedPath is a URL path like /uploads/products/{productId}/{filename}
                return addImage(productId, storedPath, isPrimary);
        }

    public List<ProductImageDTO> getImagesByProduct(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé avec l'ID: " + productId));

        return productImageRepository.findByProduct(product).stream()
                .map(productImageMapper::toDTO)
                .collect(Collectors.toList());
    }

    public ProductImageDTO getImageById(Long id) {
        ProductImage productImage = productImageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Image non trouvée avec l'ID: " + id));
        return productImageMapper.toDTO(productImage);
    }

    public ProductImageDTO updateImage(Long id, String imageUrl, boolean isPrimary) {
        ProductImage productImage = productImageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Image non trouvée avec l'ID: " + id));

        productImage.setImageUrl(imageUrl);
        productImage.setIsPrimary(isPrimary);
        ProductImage updatedImage = productImageRepository.save(productImage);
        return productImageMapper.toDTO(updatedImage);
    }

    public void deleteImage(Long id) {
        ProductImage productImage = productImageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Image non trouvée avec l'ID: " + id));
        productImageRepository.delete(productImage);
    }

    public ProductImageDTO getPrimaryImage(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé avec l'ID: " + productId));

        return productImageRepository.findByProductAndIsPrimary(product, true).stream()
                .map(productImageMapper::toDTO)
                .findFirst()
                .orElse(null);
    }

    public void deleteAllImages(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé avec l'ID: " + productId));

        productImageRepository.deleteByProduct(product);
    }
}
