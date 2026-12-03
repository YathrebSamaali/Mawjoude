package com.reco.productrecommendation.modules.product.repository;

import com.reco.productrecommendation.modules.product.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
       @Query("SELECT p FROM Product p WHERE p.isAvailable = true AND p.stock > p.reservedStock ORDER BY p.popularityScore DESC")
       List<Product> findAvailableForRecommendations(Pageable pageable);

    Page<Product> findByNameContainingIgnoreCase(String name, Pageable pageable);
    Page<Product> findByBrandContainingIgnoreCase(String brand, Pageable pageable);
    Page<Product> findByCategoryContainingIgnoreCase(String category, Pageable pageable);
    Page<Product> findByCategoryEntityId(Long categoryId, Pageable pageable);
    
    @Query("SELECT COUNT(p) FROM Product p WHERE p.categoryEntity.id = :categoryId")
    long countByCategoryEntityId(@Param("categoryId") Long categoryId);
    
    @Query("SELECT p FROM Product p WHERE p.categoryEntity.id IN :categoryIds")
    Page<Product> findByCategoryEntityIdIn(@Param("categoryIds") List<Long> categoryIds, Pageable pageable);
    Page<Product> findByPriceBetween(BigDecimal minPrice, BigDecimal maxPrice, Pageable pageable);
    Page<Product> findByIsAvailable(Boolean available, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE " +
           "(:name IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :name, '%'))) AND " +
           "(:brand IS NULL OR LOWER(CAST(p.brand AS string)) LIKE LOWER(CONCAT('%', :brand, '%'))) AND " +
           "(:minPrice IS NULL OR p.price >= :minPrice) AND " +
           "(:maxPrice IS NULL OR p.price <= :maxPrice) AND " +
           "(:available IS NULL OR p.isAvailable = :available) AND " +
           "(:minRating IS NULL OR p.ratingAvg >= :minRating) AND " +
           "(:promotion IS NULL OR EXISTS (SELECT 1 FROM Offer o WHERE o.product.id = p.id AND o.active = true AND o.startDate <= CURRENT_TIMESTAMP AND o.endDate >= CURRENT_TIMESTAMP))")
    Page<Product> findByFilters(@Param("name") String name,
                                @Param("brand") String brand,
                                @Param("category") String category,
                                @Param("minPrice") BigDecimal minPrice,
                                @Param("maxPrice") BigDecimal maxPrice,
                                @Param("available") Boolean available,
                                @Param("minRating") Float minRating,
                                @Param("promotion") Boolean promotion,
                                Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.categoryEntity.id IN :categoryIds AND " +
           "(:name IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :name, '%'))) AND " +
           "(:brand IS NULL OR LOWER(CAST(p.brand AS string)) LIKE LOWER(CONCAT('%', :brand, '%'))) AND " +
           "(:minPrice IS NULL OR p.price >= :minPrice) AND " +
           "(:maxPrice IS NULL OR p.price <= :maxPrice) AND " +
           "(:available IS NULL OR p.isAvailable = :available) AND " +
           "(:minRating IS NULL OR p.ratingAvg >= :minRating) AND " +
           "(:promotion IS NULL OR EXISTS (SELECT 1 FROM Offer o WHERE o.product.id = p.id AND o.active = true AND o.startDate <= CURRENT_TIMESTAMP AND o.endDate >= CURRENT_TIMESTAMP))")
    Page<Product> findByCategoryEntityIdInAndFilters(@Param("categoryIds") List<Long> categoryIds,
                                                     @Param("name") String name,
                                                     @Param("brand") String brand,
                                                     @Param("minPrice") BigDecimal minPrice,
                                                     @Param("maxPrice") BigDecimal maxPrice,
                                                     @Param("available") Boolean available,
                                                     @Param("minRating") Float minRating,
                                                     @Param("promotion") Boolean promotion,
                                                     Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.vendor.id = :vendorId")
    Page<Product> findByVendorId(@Param("vendorId") Long vendorId, Pageable pageable);
    
    @Query("SELECT COUNT(p) FROM Product p WHERE p.vendor.id = :vendorId")
    long countByVendorId(@Param("vendorId") Long vendorId);
    
    @Query("SELECT COUNT(p) FROM Product p WHERE p.isAvailable = true")
    long countByIsAvailableTrue();
    
    @Query("SELECT COUNT(p) FROM Product p WHERE p.vendor.id = :vendorId AND p.isAvailable = true")
    long countByVendorIdAndIsAvailableTrue(@Param("vendorId") Long vendorId);
    
    @Query("SELECT COUNT(p) FROM Product p WHERE p.vendor.id = :vendorId AND p.stock > :stock")
    long countByVendorIdAndStockGreaterThan(@Param("vendorId") Long vendorId, @Param("stock") int stock);

    @Query("SELECT p FROM Product p WHERE p.vendor.id = :vendorId AND p.stock <= :threshold ORDER BY p.stock ASC")
    List<com.reco.productrecommendation.modules.product.entity.Product> findLowStockProductsByVendorId(@Param("vendorId") Long vendorId, @Param("threshold") int threshold, Pageable pageable);

    @Query("SELECT new com.reco.productrecommendation.modules.analytics.dto.BestSellingProductDTO(p.id, p.name, COALESCE(SUM(oi.quantity), 0), p.price) " +
           "FROM Product p LEFT JOIN p.orderItems oi " +
           "WHERE p.vendor.id = :vendorId " +
           "GROUP BY p.id, p.name, p.price " +
           "ORDER BY COALESCE(SUM(oi.quantity), 0) DESC")
    List<com.reco.productrecommendation.modules.analytics.dto.BestSellingProductDTO> findBestSellingProductsByVendorId(@Param("vendorId") Long vendorId, Pageable pageable);

    @Query("SELECT new com.reco.productrecommendation.modules.analytics.dto.BestSellingProductDTO(p.id, p.name, COALESCE(SUM(oi.quantity), 0), p.price) " +
           "FROM Product p LEFT JOIN p.orderItems oi " +
           "WHERE p.vendor.id = :vendorId " +
           "GROUP BY p.id, p.name, p.price " +
           "ORDER BY COALESCE(SUM(oi.quantity), 0) ASC")
    List<com.reco.productrecommendation.modules.analytics.dto.BestSellingProductDTO> findWorstSellingProductsByVendorId(@Param("vendorId") Long vendorId, Pageable pageable);

    @Query("SELECT p.categoryEntity.name as category, COALESCE(SUM(oi.quantity), 0) as productsSold, COALESCE(SUM(oi.quantity * oi.price), 0) as revenue " +
           "FROM Product p LEFT JOIN p.orderItems oi " +
           "WHERE p.vendor.id = :vendorId " +
           "GROUP BY p.categoryEntity.name " +
           "ORDER BY revenue DESC")
    List<Object[]> findSalesByCategoryForVendor(@Param("vendorId") Long vendorId);

    /**
     * Finds a product by ID with pessimistic locking (SELECT FOR UPDATE)
     * This prevents race conditions during stock reservation
     * 
     * @param id The product ID
     * @return The product with row lock
     */
    @Query("SELECT p FROM Product p WHERE p.id = :id")
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    java.util.Optional<Product> findByIdWithLock(@Param("id") Long id);

    @Query("SELECT COUNT(p) FROM Product p WHERE p.stock <= :threshold AND p.stock > 0")
    long countByStockLessThanEqualAndStockGreaterThan(@Param("threshold") int threshold);

    @Query("SELECT COUNT(p) FROM Product p WHERE p.stock = 0")
    long countByStockEquals();
}