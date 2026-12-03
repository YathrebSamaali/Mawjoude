package com.reco.productrecommendation.modules.review.repository;

import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.review.entity.Review;
import com.reco.productrecommendation.modules.user.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    
    @Query("SELECT r FROM Review r WHERE r.product.id = :productId AND r.approved = true")
    List<Review> findByProduct_Id(@Param("productId") Long productId);
    
    @Query("SELECT r FROM Review r WHERE r.user.id = :userId")
    List<Review> findByUser_Id(@Param("userId") Long userId);
    
    @Query("SELECT r FROM Review r WHERE r.product = :product AND r.approved = true")
    Page<Review> findByProduct(@Param("product") Product product, Pageable pageable);
    
    @Query("SELECT r FROM Review r WHERE r.user.id = :userId AND r.product.id = :productId")
    Optional<Review> findByUser_IdAndProduct_Id(@Param("userId") Long userId, @Param("productId") Long productId);
    
    @Query("SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END FROM Review r WHERE r.user.id = :userId AND r.product.id = :productId")
    boolean existsByUser_IdAndProduct_Id(@Param("userId") Long userId, @Param("productId") Long productId);
    
    boolean existsByUserAndProduct(User user, Product product);

    @Query("""
            SELECT r FROM Review r
            WHERE (:productId IS NULL OR r.product.id = :productId)
              AND (:userId IS NULL OR r.user.id = :userId)
              AND (:rating IS NULL OR r.rating = :rating)
              AND r.approved = true
              AND (
                  :keyword IS NULL OR :keyword = '' OR
                  LOWER(r.comment) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
                  LOWER(r.product.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
              )
            ORDER BY r.createdAt DESC
            """)
    Page<Review> searchReviews(
            @Param("keyword") String keyword,
            @Param("rating") Integer rating,
            @Param("productId") Long productId,
            @Param("userId") Long userId,
            Pageable pageable);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.product.id = :productId AND r.approved = true")
    Double getAverageRatingForProduct(@Param("productId") Long productId);

    @Query("SELECT COUNT(r) FROM Review r WHERE r.product.id = :productId AND r.approved = true")
    long countReviewsForProduct(@Param("productId") Long productId);

    @Query("SELECT r.product.id FROM Review r WHERE r.approved = true GROUP BY r.product.id HAVING COUNT(r) >= :minReviews ORDER BY AVG(r.rating) DESC")
    List<Long> findTopProductIdsByRating(@Param("minReviews") long minReviews, Pageable pageable);

    @Query("select count(r) from Review r where r.product.id = :productId")
    long countByProductId(@Param("productId") Long productId);
    
    @Query("SELECT COUNT(r) FROM Review r WHERE r.product.vendor.id = :vendorId")
    long countByVendorId(@Param("vendorId") Long vendorId);
    
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.product.vendor.id = :vendorId")
    Double findAverageRatingByVendorId(@Param("vendorId") Long vendorId);

    @Query("SELECT r FROM Review r WHERE r.product.vendor.id = :vendorId")
    Page<Review> findByProduct_VendorId(@Param("vendorId") Long vendorId, Pageable pageable);
}