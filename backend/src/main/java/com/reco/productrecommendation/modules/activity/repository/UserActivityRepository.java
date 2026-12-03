package com.reco.productrecommendation.modules.activity.repository;

import com.reco.productrecommendation.modules.activity.entity.UserActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface UserActivityRepository extends JpaRepository<UserActivity, Long> {

    @Modifying
    @Transactional
    @Query(value = """
        INSERT INTO user_activity (user_id, product_id, activity_type, occurred_at, metadata)
        VALUES (:userId, :productId, 'PURCHASE', :occurredAt, CAST(:metadata AS jsonb))
        ON CONFLICT DO NOTHING
        """, nativeQuery = true)
    int insertDeliveredPurchase(
        @Param("userId") Long userId,
        @Param("productId") Long productId,
        @Param("occurredAt") LocalDateTime occurredAt,
        @Param("metadata") String metadata);

    @Query("SELECT ua FROM UserActivity ua WHERE ua.user.id = :userId AND ua.product IS NOT NULL ORDER BY ua.occurredAt DESC")
    List<UserActivity> findByUserIdWithProduct(@Param("userId") Long userId);

    @Query("SELECT DISTINCT ua.product.id FROM UserActivity ua WHERE ua.user.id = :userId AND ua.product IS NOT NULL ORDER BY ua.occurredAt DESC")
    List<Long> findProductIdsByUserId(@Param("userId") Long userId);

    @Query("SELECT DISTINCT ua.user.id, ua.product.id FROM UserActivity ua WHERE ua.user IS NOT NULL AND ua.product IS NOT NULL")
    List<Object[]> findAllUserProductInteractions();

    @Query("SELECT ua.product.id, COUNT(*) as count FROM UserActivity ua WHERE ua.product IS NOT NULL GROUP BY ua.product.id ORDER BY count DESC")
    List<Object[]> findPopularProductIds();

    @Query("SELECT ua FROM UserActivity ua WHERE ua.user.id = :userId AND ua.occurredAt >= :since")
    List<UserActivity> findByUserIdAndOccurredAtAfter(@Param("userId") Long userId, @Param("since") LocalDateTime since);
}
