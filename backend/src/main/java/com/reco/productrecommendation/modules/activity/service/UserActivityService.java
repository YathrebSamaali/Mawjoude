package com.reco.productrecommendation.modules.activity.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.reco.productrecommendation.modules.activity.entity.UserActivity;
import com.reco.productrecommendation.modules.activity.repository.UserActivityRepository;
import com.reco.productrecommendation.modules.category.entity.Category;
import com.reco.productrecommendation.modules.category.repository.CategoryRepositoryPort;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
@Transactional
public class UserActivityService {
    private static final Logger LOGGER = LoggerFactory.getLogger(UserActivityService.class);

    private final UserActivityRepository userActivityRepository;
    private final UserRepositoryPort userRepository;
    private final ProductRepository productRepository;
    private final CategoryRepositoryPort categoryRepository;
    private final ObjectMapper objectMapper;

    public UserActivityService(
            UserActivityRepository userActivityRepository,
            UserRepositoryPort userRepository,
            ProductRepository productRepository,
            CategoryRepositoryPort categoryRepository,
            ObjectMapper objectMapper) {
        this.userActivityRepository = userActivityRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.objectMapper = objectMapper;
    }

    public void trackActivity(Long userId, Long productId, Long categoryId, String activityType, Map<String, Object> metadata) {
        try {
            User user = userId != null ? userRepository.findById(userId).orElse(null) : null;
            Product product = productId != null ? productRepository.findById(productId).orElse(null) : null;
            Category category = categoryId != null ? categoryRepository.findById(categoryId).orElse(null) : null;

            String metadataJson = null;
            if (metadata != null && !metadata.isEmpty()) {
                try {
                    metadataJson = objectMapper.writeValueAsString(metadata);
                } catch (JsonProcessingException e) {
                    LOGGER.warn("Failed to serialize metadata for user activity", e);
                }
            }

            UserActivity activity = new UserActivity(user, product, category, activityType, metadataJson);
            userActivityRepository.save(activity);
        } catch (Exception e) {
            LOGGER.error("Failed to track user activity: userId={}, productId={}, activityType={}", 
                    userId, productId, activityType, e);
        }
    }

    @Transactional(readOnly = true)
    public java.util.List<Long> getProductIdsForUser(Long userId) {
        return userActivityRepository.findProductIdsByUserId(userId);
    }

    @Transactional(readOnly = true)
    public java.util.List<Object[]> getAllUserProductInteractions() {
        return userActivityRepository.findAllUserProductInteractions();
    }

    @Transactional(readOnly = true)
    public java.util.List<Object[]> getPopularProductIds() {
        return userActivityRepository.findPopularProductIds();
    }
}
