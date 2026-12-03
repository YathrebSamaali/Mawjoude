package com.reco.productrecommendation.modules.cart.repository;

import com.reco.productrecommendation.modules.cart.entity.CartItem;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.user.entity.User;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long>, CartRepositoryPort {

    @Override
    List<CartItem> findByUser(User user);

    @Override
    Optional<CartItem> findByUserAndProduct(User user, Product product);

    @Override
    void deleteByUser(User user);

    @Override
    void deleteByUserAndProduct(User user, Product product);

    @Override
    @Query("select count(ci) from CartItem ci where ci.user.id = :userId")
    long countByUserId(@Param("userId") Long userId);

    @Override
    @Query("select count(ci) from CartItem ci where ci.user.id = :userId and ci.product.id = :productId")
    long countByUserIdAndProductId(@Param("userId") Long userId, @Param("productId") Long productId);

    @Override
    @Query("select coalesce(sum(ci.quantity * ci.unitPrice), 0) from CartItem ci where ci.user.id = :userId")
    BigDecimal calculateTotalByUserId(@Param("userId") Long userId);

    @Override
    default boolean existsByUserAndProduct(User user, Product product) {
        return findByUserAndProduct(user, product).isPresent();
    }

    @Query("select count(ci) from CartItem ci where ci.product.id = :productId")
    long countByProductId(@Param("productId") Long productId);
}
