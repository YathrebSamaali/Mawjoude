package com.reco.productrecommendation.modules.review.service;

import com.reco.productrecommendation.exceptions.DuplicateResourceException;
import com.reco.productrecommendation.exceptions.ResourceNotFoundException;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.product.service.ProductService;
import com.reco.productrecommendation.modules.admin.audit.service.AdminAuditService;
import com.reco.productrecommendation.modules.review.dto.ReviewDTO;
import com.reco.productrecommendation.modules.review.dto.ReviewResponseDTO;
import com.reco.productrecommendation.modules.review.dto.ReviewSearchRequestDTO;
import com.reco.productrecommendation.modules.review.entity.Review;
import com.reco.productrecommendation.modules.review.mapper.ReviewMapper;
import com.reco.productrecommendation.modules.review.repository.ReviewRepository;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepositoryPort userRepository;
    private final ProductRepository productRepository;
    private final ReviewMapper reviewMapper;
    private final ProductService productService;
    private final OrderRepository orderRepository;
    private final AdminAuditService adminAuditService;

    public ReviewService(
            ReviewRepository reviewRepository,
            UserRepositoryPort userRepository,
            ProductRepository productRepository,
            ReviewMapper reviewMapper,
            ProductService productService,
            OrderRepository orderRepository,
            AdminAuditService adminAuditService) {
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.reviewMapper = reviewMapper;
        this.productService = productService;
        this.orderRepository = orderRepository;
        this.adminAuditService = adminAuditService;
    }

    public ReviewDTO createReview(Long userId, Long productId, int rating, String comment) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé avec l'ID: " + productId));

        if (reviewRepository.existsByUser_IdAndProduct_Id(userId, productId)) {
            throw new DuplicateResourceException("Vous avez déjà publié un avis pour ce produit");
        }

        // Vérifier que l'utilisateur a acheté le produit avec un statut valide
        boolean hasPurchased = orderRepository.existsByUserAndProductWithValidStatus(userId, productId);
        if (!hasPurchased) {
            throw new IllegalArgumentException("Vous devez avoir acheté ce produit (commande confirmée, livrée ou complétée) pour pouvoir publier un avis");
        }

        Review review = new Review(user, product, rating, comment);
        Review savedReview = reviewRepository.save(review);

        updateProductRating(productId);

        return reviewMapper.toDTO(savedReview);
    }

    @Transactional(readOnly = true)
    public Page<ReviewResponseDTO> getReviewsByProduct(Long productId, Pageable pageable) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé avec l'ID: " + productId));

        return reviewRepository.findByProduct(product, pageable)
                .map(reviewMapper::toResponseDTO);
    }

    @Transactional(readOnly = true)
    public List<ReviewResponseDTO> getReviewsByUser(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return reviewRepository.findByUser_Id(userId).stream()
                .map(reviewMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ReviewResponseDTO getReviewById(Long id) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Avis non trouvé avec l'ID: " + id));
        return reviewMapper.toResponseDTO(review);
    }

    public ReviewDTO updateReview(Long id, Long userId, int rating, String comment) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Avis non trouvé avec l'ID: " + id));

        // Vérifier que l'utilisateur est l'auteur de l'avis
        if (!review.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Vous n'êtes pas autorisé à modifier cet avis");
        }

        review.setRating(rating);
        review.setComment(comment);
        Review updatedReview = reviewRepository.save(review);

        updateProductRating(review.getProduct().getId());

        return reviewMapper.toDTO(updatedReview);
    }

    @Transactional(readOnly = true)
    public Page<ReviewResponseDTO> getAllReviews(Pageable pageable) {
        return reviewRepository.findAll(pageable)
                .map(reviewMapper::toResponseDTO);
    }

    public ReviewDTO approveReview(Long id) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Avis non trouvé avec l'ID: " + id));
        review.setApproved(true);
        review.setReported(false);
        Review saved = reviewRepository.save(review);
        logModerationAction("APPROVE_REVIEW", "REVIEW", id, review.getComment(), saved, null, "Avis approuvé par l'administration");
        return reviewMapper.toDTO(saved);
    }

    public ReviewDTO rejectReview(Long id) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Avis non trouvé avec l'ID: " + id));
        review.setApproved(false);
        review.setReported(true);
        Review saved = reviewRepository.save(review);
        logModerationAction("REJECT_REVIEW", "REVIEW", id, review.getComment(), null, saved, "Avis rejeté par l'administration");
        return reviewMapper.toDTO(saved);
    }

    public void deleteReviewByAdmin(Long id) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Avis non trouvé avec l'ID: " + id));
        Long productId = review.getProduct().getId();
        logModerationAction("DELETE_REVIEW", "REVIEW", id, review.getComment(), null, null, "Avis supprimé par l'administration");
        reviewRepository.delete(review);
        updateProductRating(productId);
    }

    public void deleteReview(Long id, Long userId) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Avis non trouvé avec l'ID: " + id));

        // Vérifier que l'utilisateur est l'auteur de l'avis
        if (!review.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Vous n'êtes pas autorisé à supprimer cet avis");
        }

        Long productId = review.getProduct().getId();
        reviewRepository.delete(review);

        updateProductRating(productId);
    }

    @Transactional(readOnly = true)
    public Double getAverageRatingForProduct(Long productId) {
        Double avgRating = reviewRepository.getAverageRatingForProduct(productId);
        return avgRating != null ? avgRating : 0.0;
    }

    @Transactional(readOnly = true)
    public long getReviewCountForProduct(Long productId) {
        return reviewRepository.countReviewsForProduct(productId);
    }

    @Transactional(readOnly = true)
    public boolean hasUserReviewedProduct(Long userId, Long productId) {
        return reviewRepository.existsByUser_IdAndProduct_Id(userId, productId);
    }

    @Transactional(readOnly = true)
    public Page<ReviewResponseDTO> searchReviews(ReviewSearchRequestDTO searchRequest, Pageable pageable) {
        String normalizedKeyword = searchRequest == null || searchRequest.keyword() == null
                ? null
                : searchRequest.keyword().trim();

        if (normalizedKeyword != null && normalizedKeyword.isBlank()) {
            normalizedKeyword = null;
        }

        Long productId = searchRequest == null ? null : searchRequest.productId();
        Long userId = searchRequest == null ? null : searchRequest.userId();
        Integer rating = searchRequest == null ? null : searchRequest.rating();

        return reviewRepository.searchReviews(normalizedKeyword, rating, productId, userId, pageable)
                .map(reviewMapper::toResponseDTO);
    }

    @Transactional(readOnly = true)
    public List<Long> getTopProductsByRating(long minReviews, Pageable pageable) {
        return reviewRepository.findTopProductIdsByRating(minReviews, pageable);
    }

    @Transactional(readOnly = true)
    public Page<ReviewResponseDTO> getVendorProductReviews(Long vendorId, Pageable pageable) {
        return reviewRepository.findByProduct_VendorId(vendorId, pageable)
                .map(reviewMapper::toResponseDTO);
    }

    public ReviewResponseDTO addVendorResponse(Long reviewId, String response) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Avis non trouvé avec l'ID: " + reviewId));
        review.setVendorResponse(response);
        review.setVendorResponseAt(java.time.LocalDateTime.now());
        return reviewMapper.toResponseDTO(reviewRepository.save(review));
    }

    public ReviewResponseDTO removeVendorResponse(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Avis non trouvé avec l'ID: " + reviewId));
        review.setVendorResponse(null);
        review.setVendorResponseAt(null);
        return reviewMapper.toResponseDTO(reviewRepository.save(review));
    }

    private void logModerationAction(String action, String entityType, Long entityId, String entityName, Object oldValue, Object newValue, String description) {
        HttpServletRequest request = null;
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String adminEmail = authentication != null && authentication.isAuthenticated()
                    ? authentication.getName()
                    : "admin@system";
            if (adminEmail != null && !adminEmail.isBlank()) {
                adminAuditService.logAction(action, entityType, entityId, entityName, description, oldValue, newValue, "SUCCESS", request);
            }
        } catch (Exception ex) {
            // Never break the business action because audit must be best effort.
        }
    }

    private void updateProductRating(Long productId) {
        Double avgRating = getAverageRatingForProduct(productId);
        long reviewCount = getReviewCountForProduct(productId);

        productService.updateRating(
                productId,
                avgRating != null ? avgRating.floatValue() : 0.0f,
                (int) reviewCount
        );
    }
}
