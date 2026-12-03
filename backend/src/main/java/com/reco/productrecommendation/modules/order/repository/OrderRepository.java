package com.reco.productrecommendation.modules.order.repository;

import com.reco.productrecommendation.common.enums.OrderStatus;
import com.reco.productrecommendation.modules.analytics.dto.BestSellingProductDTO;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.user.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    
    @Query("SELECT o FROM SalesOrder o WHERE o.user.id = :userId")
    List<Order> findByUser_Id(@Param("userId") Long userId);

    @Query("SELECT o FROM SalesOrder o WHERE o.user.id = :userId")
    Page<Order> findByUser_Id(@Param("userId") Long userId, Pageable pageable);
    
    List<Order> findByStatus(OrderStatus status);

    @Query("SELECT o FROM SalesOrder o WHERE o.user.id = :userId AND o.status = :status")
    List<Order> findByUser_IdAndStatus(@Param("userId") Long userId, @Param("status") OrderStatus status);

    Page<Order> findByUser(User user, Pageable pageable);

    @EntityGraph(attributePaths = {"user"})
    @Override
    Page<Order> findAll(Pageable pageable);

    Page<Order> findByStatus(OrderStatus status, Pageable pageable);

    @Override
    Optional<Order> findById(Long id);

       @EntityGraph(attributePaths = {"user", "items", "items.product"})
       @Query("SELECT o FROM SalesOrder o WHERE o.id = :id")
       Optional<Order> findWithItemsById(@Param("id") Long id);

    @Query("SELECT SUM(o.total) FROM SalesOrder o WHERE o.status = com.reco.productrecommendation.common.enums.OrderStatus.DELIVERED")
    BigDecimal sumAllTotals();

    @Query("SELECT new com.reco.productrecommendation.modules.analytics.dto.BestSellingProductDTO(oi.product.id, oi.product.name, SUM(oi.quantity), oi.product.price) " +
           "FROM OrderItem oi JOIN oi.order o " +
           "WHERE o.status = com.reco.productrecommendation.common.enums.OrderStatus.DELIVERED " +
           "GROUP BY oi.product.id, oi.product.name, oi.product.price " +
           "ORDER BY SUM(oi.quantity) DESC")
    List<BestSellingProductDTO> findTopSellingProducts(Pageable pageable);

    @Query("SELECT COUNT(DISTINCT oi.product.id) FROM OrderItem oi JOIN oi.order o WHERE o.status = com.reco.productrecommendation.common.enums.OrderStatus.DELIVERED")
    long countTopSellingProducts();

    @Query("SELECT COUNT(o) FROM SalesOrder o WHERE o.status = :status")
    long countByStatus(@Param("status") OrderStatus status);

    @Query("SELECT SUM(o.total) FROM SalesOrder o WHERE o.status = com.reco.productrecommendation.common.enums.OrderStatus.DELIVERED AND o.createdAt >= :startDate")
    BigDecimal getTotalRevenueSince(@Param("startDate") LocalDateTime startDate);
    
    @Query("SELECT SUM(o.total) FROM SalesOrder o WHERE o.status = com.reco.productrecommendation.common.enums.OrderStatus.DELIVERED AND o.createdAt BETWEEN :startDate AND :endDate")
    BigDecimal getTotalRevenueBetween(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT COUNT(o) FROM SalesOrder o WHERE o.user = :user")
    long countByUser(@Param("user") User user);

    @Query("SELECT COUNT(o) FROM SalesOrder o WHERE o.user.id = :userId")
    long countByUser_Id(@Param("userId") Long userId);

    @Query("SELECT DISTINCT o FROM SalesOrder o JOIN o.items oi JOIN oi.product p WHERE p.vendor IS NOT NULL AND p.vendor.id = :vendorId")
    Page<Order> findByVendorId(@Param("vendorId") Long vendorId, Pageable pageable);

    @Query("SELECT COUNT(DISTINCT o) FROM SalesOrder o JOIN o.items oi WHERE oi.product.vendor IS NOT NULL AND oi.product.vendor.id = :vendorId")
    long countByVendorId(@Param("vendorId") Long vendorId);

    @Query("SELECT COUNT(DISTINCT o.user.id) FROM SalesOrder o JOIN o.items oi WHERE oi.product.vendor.id = :vendorId")
    long countDistinctCustomersByVendorId(@Param("vendorId") Long vendorId);

    @Query("SELECT new com.reco.productrecommendation.modules.vendor.dto.VendorCustomerDTO(" +
           "o.user.id, " +
           "o.user.name, " +
           "o.user.name, " +
           "null, " +
           "o.user.email, " +
           "o.user.phoneNumber, " +
           "COUNT(o), " +
           "SUM(o.total), " +
           "MAX(o.createdAt), " +
           "o.user.isActive" +
           ") " +
           "FROM SalesOrder o JOIN o.items oi " +
           "WHERE oi.product.id IN (SELECT p.id FROM Product p WHERE p.vendor.id = :vendorId) " +
           "GROUP BY o.user.id, o.user.name, o.user.email, o.user.phoneNumber, o.user.isActive")
    Page<com.reco.productrecommendation.modules.vendor.dto.VendorCustomerDTO> findVendorCustomers(@Param("vendorId") Long vendorId, Pageable pageable);

    @Query("SELECT CASE WHEN COUNT(o) > 0 THEN true ELSE false END " +
           "FROM SalesOrder o JOIN o.items oi " +
           "WHERE oi.product.id IN (SELECT p.id FROM Product p WHERE p.vendor.id = :vendorId) AND o.user.id = :customerId")
    boolean existsByVendorAndCustomer(@Param("vendorId") Long vendorId, @Param("customerId") Long customerId);

    @Query("SELECT new com.reco.productrecommendation.modules.vendor.dto.VendorCustomerDTO(" +
           "o.user.id, " +
           "o.user.name, " +
           "o.user.name, " +
           "null, " +
           "o.user.email, " +
           "o.user.phoneNumber, " +
           "COUNT(o), " +
           "SUM(o.total), " +
           "MAX(o.createdAt), " +
           "o.user.isActive" +
           ") " +
           "FROM SalesOrder o JOIN o.items oi " +
           "WHERE oi.product.id IN (SELECT p.id FROM Product p WHERE p.vendor.id = :vendorId) AND o.user.id = :customerId " +
           "GROUP BY o.user.id, o.user.name, o.user.email, o.user.phoneNumber, o.user.isActive")
    com.reco.productrecommendation.modules.vendor.dto.VendorCustomerDTO findVendorCustomerById(@Param("vendorId") Long vendorId, @Param("customerId") Long customerId);

    @Query("SELECT o FROM SalesOrder o JOIN o.items oi " +
           "WHERE oi.product.id IN (SELECT p.id FROM Product p WHERE p.vendor.id = :vendorId) AND o.user.id = :customerId " +
           "GROUP BY o " +
           "ORDER BY o.createdAt DESC")
    Page<Order> findOrdersByVendorAndCustomer(
            @Param("vendorId") Long vendorId,
            @Param("customerId") Long customerId,
            Pageable pageable);

    // Time-series statistics for vendor
    @Query("SELECT DATE(o.createdAt) as date, SUM(o.total) as revenue, COUNT(o) as orders " +
           "FROM SalesOrder o JOIN o.items oi " +
           "WHERE oi.product.id IN (SELECT p.id FROM Product p WHERE p.vendor.id = :vendorId) AND o.createdAt >= :startDate " +
           "GROUP BY DATE(o.createdAt) " +
           "ORDER BY DATE(o.createdAt) ASC")
    List<Object[]> findVendorRevenueByDate(@Param("vendorId") Long vendorId, @Param("startDate") LocalDateTime startDate);

    @Query("SELECT SUM(oi.quantity) " +
           "FROM OrderItem oi JOIN oi.order o " +
           "WHERE oi.product.id IN (SELECT p.id FROM Product p WHERE p.vendor.id = :vendorId) AND o.createdAt >= :startDate")
    Long findVendorProductsSoldSince(@Param("vendorId") Long vendorId, @Param("startDate") LocalDateTime startDate);

    @Query("SELECT COALESCE(SUM(oi.quantity), 0) FROM OrderItem oi JOIN oi.order o " +
           "WHERE oi.product.id = :productId " +
           "AND o.status = com.reco.productrecommendation.common.enums.OrderStatus.DELIVERED " +
           "AND o.createdAt >= :startDate")
    Long findProductUnitsSoldSince(@Param("productId") Long productId, @Param("startDate") LocalDateTime startDate);

    @Query("SELECT COUNT(DISTINCT o.user.id) " +
           "FROM SalesOrder o JOIN o.items oi " +
           "WHERE oi.product.id IN (SELECT p.id FROM Product p WHERE p.vendor.id = :vendorId) AND o.createdAt >= :startDate")
    Long findVendorUniqueCustomersSince(@Param("vendorId") Long vendorId, @Param("startDate") LocalDateTime startDate);

    @Query("SELECT CASE WHEN COUNT(o) > 0 THEN true ELSE false END " +
           "FROM SalesOrder o JOIN o.items oi " +
           "WHERE o.user.id = :userId AND oi.product.id = :productId " +
           "AND o.status IN ('CONFIRMED', 'DELIVERED', 'COMPLETED')")
    boolean existsByUserAndProductWithValidStatus(@Param("userId") Long userId, @Param("productId") Long productId);

    @Query("SELECT COALESCE(p.category, 'Autre') as category, SUM(oi.quantity * oi.price) as revenue " +
           "FROM OrderItem oi JOIN oi.order o JOIN oi.product p " +
           "WHERE o.status = com.reco.productrecommendation.common.enums.OrderStatus.DELIVERED " +
           "GROUP BY COALESCE(p.category, 'Autre') " +
           "ORDER BY revenue DESC")
    List<Object[]> findRevenueByCategory();

    @Query("SELECT COUNT(o) FROM SalesOrder o WHERE o.createdAt BETWEEN :startDate AND :endDate")
    long countByCreatedAtBetween(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    @Query("SELECT COUNT(o) FROM SalesOrder o WHERE o.status = :status AND o.createdAt BETWEEN :startDate AND :endDate")
    long countByStatusAndCreatedAtBetween(@Param("status") OrderStatus status, @Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
}