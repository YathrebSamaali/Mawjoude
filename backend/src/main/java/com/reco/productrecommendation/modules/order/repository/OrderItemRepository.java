package com.reco.productrecommendation.modules.order.repository;

import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.entity.OrderItem;
import com.reco.productrecommendation.modules.product.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    
    @Query("SELECT oi FROM OrderItem oi WHERE oi.order.id = :orderId")
    List<OrderItem> findByOrder_Id(@Param("orderId") Long orderId);
    
    @Query("SELECT oi FROM OrderItem oi WHERE oi.product.id = :productId")
    List<OrderItem> findByProduct_Id(@Param("productId") Long productId);
    
    List<OrderItem> findByOrder(Order order);
    
    @Query("SELECT oi FROM OrderItem oi WHERE oi.order.id = :orderId AND oi.product.id = :productId")
    Optional<OrderItem> findByOrder_IdAndProduct_Id(@Param("orderId") Long orderId, @Param("productId") Long productId);

    @Query("select count(oi) from OrderItem oi where oi.product.id = :productId")
    long countByProductId(@Param("productId") Long productId);
}
