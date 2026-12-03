package com.reco.productrecommendation.modules.recommendation.service;

import com.reco.productrecommendation.modules.product.dto.ProductResponseDTO;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.mapper.ProductMapper;
import com.reco.productrecommendation.modules.product.entity.ProductImage;
import com.reco.productrecommendation.modules.product.repository.ProductImageRepository;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.recommendation.client.FastApiClient;
import com.reco.productrecommendation.modules.recommendation.dto.RecommendationItem;
import com.reco.productrecommendation.modules.recommendation.dto.RecommendationResponse;
import com.reco.productrecommendation.modules.recommendation.dto.SemanticSearchResponse;
import com.reco.productrecommendation.modules.recommendation.dto.SemanticSearchResultDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientException;

import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.ArrayList;
import java.util.Objects;
import java.util.function.Supplier;
import java.util.stream.Collectors;

@Service
public class RecommendationService {
    private static final Logger LOGGER = LoggerFactory.getLogger(RecommendationService.class);

    private final FastApiClient fastApiClient;
    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;
    private final ProductMapper productMapper;

    public RecommendationService(FastApiClient fastApiClient, ProductRepository productRepository,
                                 ProductImageRepository productImageRepository, ProductMapper productMapper) {
        this.fastApiClient = fastApiClient;
        this.productRepository = productRepository;
        this.productImageRepository = productImageRepository;
        this.productMapper = productMapper;
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> userRecommendations(Long userId, int topK) {
        return fromFastApi(() -> fastApiClient.userRecommendations(userId, topK), topK);
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> productRecommendations(Long productId, int topK) {
        return fromFastApi(() -> fastApiClient.productRecommendations(productId, topK), topK);
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> popularRecommendations(int topK) {
        return fromFastApi(() -> fastApiClient.popularRecommendations(topK), topK);
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> trendingRecommendations(int topK) {
        return fromFastApi(() -> fastApiClient.trendingRecommendations(topK), topK);
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> cartRecommendations(List<Long> productIds, int topK) {
        List<ProductResponseDTO> products = fromFastApi(() -> fastApiClient.cartRecommendations(productIds, topK), topK);
        return products.stream().filter(product -> !productIds.contains(product.id())).toList();
    }

    @Transactional(readOnly = true)
    public SemanticSearchResultDTO semanticSearch(String query, int topK) {
        SemanticSearchResponse response = fastApiClient.semanticSearch(query, topK);
        if (response == null || response.results() == null) {
            return new SemanticSearchResultDTO(query, Collections.emptyList());
        }

        List<Long> ids = response.results().stream()
                .map(SemanticSearchResponse.SemanticSearchItem::productId)
                .toList();
        Map<Long, ProductResponseDTO> products = hydrate(ids).stream()
                .collect(Collectors.toMap(ProductResponseDTO::id, product -> product));
        List<SemanticSearchResultDTO.Item> results = response.results().stream()
                .map(item -> new SemanticSearchResultDTO.Item(
                        products.get(item.productId()), item.score(), item.reason()))
                .filter(item -> item.product() != null)
                .toList();
        return new SemanticSearchResultDTO(response.query(), results);
    }

    private List<ProductResponseDTO> fromFastApi(Supplier<RecommendationResponse> request, int topK) {
        try {
            RecommendationResponse response = request.get();
            List<Long> ids = response == null || response.recommendations() == null
                    ? Collections.emptyList()
                    : response.recommendations().stream().map(RecommendationItem::productId).toList();
                return ids.isEmpty() ? fallbackPopular(topK) : hydrate(ids);
        } catch (RestClientException exception) {
            LOGGER.info("Using database recommendation fallback: {}", exception.getMessage());
            return fallbackPopular(topK);
        }
    }

    private List<ProductResponseDTO> hydrate(List<Long> orderedIds) {
        if (orderedIds.isEmpty()) {
            return Collections.emptyList();
        }
        Map<Long, Product> products = productRepository.findAllById(orderedIds).stream()
                .filter(Product::isAvailable)
                .filter(Product::hasAvailableStock)
                .collect(Collectors.toMap(Product::getId, product -> product));
        return orderedIds.stream()
                .map(products::get)
                .filter(product -> product != null)
                .map(product -> productMapper.toResponseDTO(product, resolveImageUrls(product)))
                .toList();
    }

    private List<ProductResponseDTO> fallbackPopular(int topK) {
        return productRepository.findAvailableForRecommendations(PageRequest.of(0, topK)).stream()
                .map(product -> productMapper.toResponseDTO(product, resolveImageUrls(product)))
                .toList();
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
}