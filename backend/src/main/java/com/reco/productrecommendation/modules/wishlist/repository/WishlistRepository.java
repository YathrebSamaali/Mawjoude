package com.reco.productrecommendation.modules.wishlist.repository;

import com.reco.productrecommendation.modules.wishlist.dto.VendorWishlistStatsDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistCategoryStatsDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistProductStatsDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistUserSummaryDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistUserWishlistDTO;
import com.reco.productrecommendation.modules.wishlist.entity.Wishlist;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.product.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * WishlistRepository - Manage user wishlists
 */
@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, Long> {
    
    @Query("SELECT w FROM Wishlist w WHERE w.user.id = :userId AND w.product.isAvailable = true")
    List<Wishlist> findByUser_Id(@Param("userId") Long userId);
    
    @Query("SELECT w FROM Wishlist w WHERE w.product.id = :productId")
    List<Wishlist> findByProduct_Id(@Param("productId") Long productId);
    
    @Query("SELECT w FROM Wishlist w WHERE w.user.id = :userId AND w.product.id = :productId")
    Optional<Wishlist> findByUser_IdAndProduct_Id(@Param("userId") Long userId, @Param("productId") Long productId);
    
    @Modifying
    @Query("DELETE FROM Wishlist w WHERE w.user.id = :userId AND w.product.id = :productId")
    void deleteByUser_IdAndProduct_Id(@Param("userId") Long userId, @Param("productId") Long productId);

    // Derived queries using entity references (used by service layer)
    Page<Wishlist> findByUserAndProductIsAvailableTrue(User user, Pageable pageable);
    List<Wishlist> findByUserAndProductIsAvailableTrue(User user);
    Optional<Wishlist> findByUserAndProduct(User user, Product product);
    boolean existsByUserAndProduct(User user, Product product);
    void deleteByUserAndProduct(User user, Product product);
    void deleteByUser(User user);

    long countByUser(User user);

    @Query("SELECT COUNT(w) FROM Wishlist w WHERE w.user.id = :userId")
    long countByUser_Id(@Param("userId") Long userId);

    @Query("SELECT CASE WHEN COUNT(w) > 0 THEN true ELSE false END FROM Wishlist w WHERE w.user.id = :userId AND w.product.id = :productId")
    boolean existsByUserAndProduct(@Param("userId") Long userId, @Param("productId") Long productId);

    @Query("select count(w) from Wishlist w where w.product.id = :productId")
    long countByProductId(@Param("productId") Long productId);

    @Query("SELECT COUNT(DISTINCT w.user.id) FROM Wishlist w")
    long countDistinctUsersWithWishlist();

    @Query("SELECT COUNT(DISTINCT w.product.id) FROM Wishlist w")
    long countDistinctProductsInWishlist();

    @Query("SELECT new com.reco.productrecommendation.modules.wishlist.dto.WishlistCategoryStatsDTO(COALESCE(p.category, 'Non catégorisé'), COUNT(w), 0.0) " +
           "FROM Wishlist w JOIN w.product p GROUP BY COALESCE(p.category, 'Non catégorisé') ORDER BY COUNT(w) DESC")
    List<WishlistCategoryStatsDTO> findTopCategories(Pageable pageable);

    @Query("SELECT new com.reco.productrecommendation.modules.wishlist.dto.WishlistProductStatsDTO(p.id, p.name, COALESCE(p.category, 'Non catégorisé'), COUNT(w), COALESCE(p.thumbnailUrl, ''), 0.0, 0.0) " +
           "FROM Wishlist w JOIN w.product p GROUP BY p.id, p.name, p.category, p.thumbnailUrl ORDER BY COUNT(w) DESC")
    List<WishlistProductStatsDTO> findTopProducts(Pageable pageable);

    @Query("SELECT new com.reco.productrecommendation.modules.wishlist.dto.WishlistUserSummaryDTO(u.id, u.name, u.email, COUNT(w)) " +
           "FROM Wishlist w JOIN w.user u GROUP BY u.id, u.name, u.email ORDER BY COUNT(w) DESC")
    Page<WishlistUserSummaryDTO> findUsersWithWishlistSummary(Pageable pageable);

    @Query("SELECT new com.reco.productrecommendation.modules.wishlist.dto.WishlistUserWishlistDTO(p.id, p.name, COALESCE(p.thumbnailUrl, ''), COALESCE(p.category, 'Non catégorisé'), w.createdAt) " +
           "FROM Wishlist w JOIN w.product p JOIN w.user u WHERE u.id = :userId ORDER BY w.createdAt DESC")
    Page<WishlistUserWishlistDTO> findWishlistItemsForUser(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT w FROM Wishlist w WHERE w.product.vendor.id = :vendorId")
    Page<Wishlist> findByProduct_VendorId(@Param("vendorId") Long vendorId, Pageable pageable);

    @Query("SELECT new com.reco.productrecommendation.modules.wishlist.dto.VendorWishlistStatsDTO(" +
           "p.id, p.name, COALESCE(p.category, 'Non catégorisé'), p.price, COUNT(w), p.stock, " +
           "CASE WHEN p.isAvailable = true THEN 'Actif' ELSE 'Inactif' END, " +
           "COALESCE(p.thumbnailUrl, ''), COALESCE(p.sku, '')) " +
           "FROM Wishlist w JOIN w.product p WHERE p.vendor.id = :vendorId " +
           "GROUP BY p.id, p.name, p.category, p.price, p.stock, p.isAvailable, p.thumbnailUrl, p.sku " +
           "ORDER BY COUNT(w) DESC")
    Page<VendorWishlistStatsDTO> findVendorWishlistStats(@Param("vendorId") Long vendorId, Pageable pageable);
}
