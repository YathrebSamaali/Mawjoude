package com.reco.productrecommendation.modules.admin.service;

import com.reco.productrecommendation.modules.analytics.dto.DashboardStats;
import com.reco.productrecommendation.modules.analytics.service.AnalyticsService;
import com.reco.productrecommendation.modules.category.dto.CategoryRequest;
import com.reco.productrecommendation.modules.category.dto.CategoryResponse;
import com.reco.productrecommendation.modules.category.service.CategoryService;
import com.reco.productrecommendation.modules.order.dto.OrderResponseDTO;
import com.reco.productrecommendation.modules.order.service.OrderService;
import com.reco.productrecommendation.modules.product.dto.ProductRequestDTO;
import com.reco.productrecommendation.modules.product.dto.ProductResponseDTO;
import com.reco.productrecommendation.modules.product.dto.ProductDetailDTO;
import com.reco.productrecommendation.modules.product.service.ProductService;
import com.reco.productrecommendation.modules.review.dto.ReviewResponseDTO;
import com.reco.productrecommendation.modules.review.dto.ReviewSearchRequestDTO;
import com.reco.productrecommendation.modules.review.service.ReviewService;
import com.reco.productrecommendation.modules.admin.dto.AdminProfileDTO;
import com.reco.productrecommendation.modules.admin.entity.Admin;
import com.reco.productrecommendation.modules.admin.repository.AdminRepository;
import com.reco.productrecommendation.modules.user.dto.UserProfileDTO;
import com.reco.productrecommendation.modules.user.dto.UserRequestDTO;
import com.reco.productrecommendation.modules.user.dto.UserResponseDTO;
import com.reco.productrecommendation.modules.user.exception.UserNotFoundException;
import com.reco.productrecommendation.modules.user.service.UserService;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistProductStatsDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistStatsDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistUserSummaryDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistUserWishlistDTO;
import com.reco.productrecommendation.modules.wishlist.service.WishlistService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
public class AdminService {

    private static final Logger log = LoggerFactory.getLogger(AdminService.class);

    private final AnalyticsService analyticsService;
    private final UserService userService;
    private final ProductService productService;
    private final OrderService orderService;
    private final CategoryService categoryService;
    private final ReviewService reviewService;
    private final WishlistService wishlistService;
    private final AdminRepository adminRepository;

    public AdminService(AnalyticsService analyticsService,
                        UserService userService,
                        ProductService productService,
                        OrderService orderService,
                        CategoryService categoryService,
                        ReviewService reviewService,
                        WishlistService wishlistService,
                        AdminRepository adminRepository) {
        this.analyticsService = analyticsService;
        this.userService = userService;
        this.productService = productService;
        this.orderService = orderService;
        this.categoryService = categoryService;
        this.reviewService = reviewService;
        this.wishlistService = wishlistService;
        this.adminRepository = adminRepository;
    }

    // ========== DASHBOARD ==========
    public DashboardStats getDashboardStats(int page, int size) {
        return analyticsService.getDashboardStats(page, size);
    }

    // ========== USER MANAGEMENT ==========
    public Page<UserResponseDTO> getAllUsers(Pageable pageable) {
        return userService.getAllUsers(pageable);
    }

    public UserProfileDTO getUserById(Long id) {
        return userService.getUserProfileById(id);
    }

    public AdminProfileDTO getCurrentAdminProfile(Admin admin) {
        return new AdminProfileDTO(
                admin.getId(),
                admin.getEmail(),
                admin.getFirstName(),
                admin.getLastName(),
                admin.getPhone(),
                admin.getLocation(),
                admin.getBio(),
                admin.getAvatarUrl()
        );
    }

    public AdminProfileDTO getCurrentAdminProfileByEmail(String email) {
        Admin admin = adminRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("Admin introuvable pour l'email : " + email));
        return getCurrentAdminProfile(admin);
    }

    public UserResponseDTO createUser(UserRequestDTO request) {
        return userService.createUser(request);
    }

    public UserResponseDTO updateUser(Long id, UserRequestDTO request) {
        return userService.updateUser(id, request);
    }

    public void deleteUser(Long id) {
        userService.deleteUser(id);
    }

    public UserResponseDTO activateUser(Long id) {
        return userService.activateUser(id);
    }

    public UserResponseDTO deactivateUser(Long id) {
        return userService.deactivateUser(id);
    }

    // ========== PRODUCT MANAGEMENT ==========
    public Page<ProductResponseDTO> getAllProducts(Pageable pageable) {
        return productService.getAllProducts(pageable);
    }

    public ProductDetailDTO getProductById(Long id) {
        return productService.getProductById(id);
    }

    public ProductResponseDTO createProduct(ProductRequestDTO request) {
        try {
            log.info("📦 Création produit: {} (categoryId: {})", request.name(), request.categoryId());
            ProductResponseDTO product = productService.createProduct(request);
            log.info("✅ Produit créé avec succès: {}", product.id());
            return product;
        } catch (Exception e) {
            log.error("❌ Erreur création produit '{}': {}", request.name(), e.getMessage(), e);
            throw e;
        }
    }

    public ProductResponseDTO updateProduct(Long id, ProductRequestDTO request) {
        try {
            log.info("📝 Mise à jour produit #{}: {} (categoryId: {})", id, request.name(), request.categoryId());
            ProductResponseDTO product = productService.updateProduct(id, request);
            log.info("✅ Produit mis à jour: {}", product.id());
            return product;
        } catch (Exception e) {
            log.error("❌ Erreur mise à jour produit #{}: {}", id, e.getMessage(), e);
            throw e;
        }
    }

    public void deleteProduct(Long id) {
        productService.deleteProduct(id);
    }

    public void increaseProductStock(Long id, int quantity) {
        productService.increaseStock(id, quantity);
    }

    public void decreaseProductStock(Long id, int quantity) {
        productService.decreaseStock(id, quantity);
    }

    // ========== CATEGORY MANAGEMENT ==========
    public Page<CategoryResponse> getAllCategories(Pageable pageable) {
        return categoryService.getAllCategories(pageable);
    }

    public CategoryResponse getCategoryById(Long id) {
        return categoryService.getCategoryById(id);
    }

    public CategoryResponse createCategory(CategoryRequest request) {
        return categoryService.createCategory(request);
    }

    public CategoryResponse updateCategory(Long id, CategoryRequest request) {
        return categoryService.updateCategory(id, request);
    }

    public void deleteCategory(Long id) {
        categoryService.deleteCategory(id);
    }

    public CategoryResponse activateCategory(Long id) {
        return categoryService.activateCategory(id);
    }

    public CategoryResponse deactivateCategory(Long id) {
        return categoryService.deactivateCategory(id);
    }

    // ========== ORDER MANAGEMENT ==========
    public Page<OrderResponseDTO> getAllOrders(Pageable pageable) {
        return orderService.getAllOrders(pageable);
    }

    public OrderResponseDTO getOrderById(Long id) {
        return orderService.getOrderById(id);
    }

    public OrderResponseDTO updateOrderStatus(Long id, String status) {
        return orderService.updateOrderStatus(id, status);
    }

    public void cancelOrder(Long id) {
        orderService.cancelOrder(id);
    }

    public void deleteOrder(Long id) {
        orderService.deleteOrder(id);
    }

    // ========== REVIEW MANAGEMENT ==========
    public Page<ReviewResponseDTO> searchReviews(ReviewSearchRequestDTO searchRequest, Pageable pageable) {
        return reviewService.searchReviews(searchRequest, pageable);
    }

    public ReviewResponseDTO approveReview(Long id) {
        reviewService.approveReview(id);
        return reviewService.getReviewById(id);
    }

    public ReviewResponseDTO rejectReview(Long id) {
        reviewService.rejectReview(id);
        return reviewService.getReviewById(id);
    }

    public void deleteReview(Long id) {
        reviewService.deleteReview(id, null);
    }

    public WishlistStatsDTO getWishlistStats() {
        return wishlistService.getWishlistStats();
    }

    public java.util.List<WishlistProductStatsDTO> getTopWishlistProducts(int limit) {
        return wishlistService.getTopWishlistProducts(limit);
    }

    public Page<WishlistUserSummaryDTO> getUsersWithWishlists(Pageable pageable) {
        return wishlistService.getUsersWithWishlists(pageable);
    }

    public Page<WishlistUserWishlistDTO> getUserWishlistDetails(Long userId, Pageable pageable) {
        return wishlistService.getUserWishlistDetails(userId, pageable);
    }
}