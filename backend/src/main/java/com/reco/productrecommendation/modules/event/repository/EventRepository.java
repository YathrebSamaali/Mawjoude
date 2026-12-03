package com.reco.productrecommendation.modules.event.repository;

import com.reco.productrecommendation.common.enums.EventType;
import com.reco.productrecommendation.modules.event.entity.Event;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {

    @Query("SELECT e FROM Event e WHERE e.user.id = :userId")
    Page<Event> findByUser_Id(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT e FROM Event e WHERE e.user.id = :userId")
    List<Event> findByUser_Id(@Param("userId") Long userId);

    @Query("SELECT e FROM Event e WHERE e.product.id = :productId")
    List<Event> findByProduct_Id(@Param("productId") Long productId);

    @Query("SELECT e FROM Event e WHERE e.product.id = :productId")
    Page<Event> findByProduct_Id(@Param("productId") Long productId, Pageable pageable);

    List<Event> findBySessionId(String sessionId);

    Page<Event> findBySessionId(String sessionId, Pageable pageable);

    List<Event> findByEventType(EventType eventType);

    Page<Event> findByEventType(EventType eventType, Pageable pageable);

    @Query("SELECT e FROM Event e WHERE e.user.id = :userId AND e.eventType = :eventType")
    List<Event> findByUser_IdAndEventType(@Param("userId") Long userId, @Param("eventType") EventType eventType);

    @Query("SELECT e FROM Event e WHERE e.user.id = :userId AND e.eventType = :eventType")
    Page<Event> findByUser_IdAndEventType(@Param("userId") Long userId, @Param("eventType") EventType eventType, Pageable pageable);

    @Query("SELECT e FROM Event e WHERE e.user.id = :userId AND e.product.id = :productId")
    List<Event> findByUser_IdAndProduct_Id(@Param("userId") Long userId, @Param("productId") Long productId);

    List<Event> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);

    @Query("SELECT COUNT(e) FROM Event e WHERE e.user.id = :userId")
    long countByUser_Id(@Param("userId") Long userId);

    long countByEventType(EventType eventType);

    @Query("select count(e) from Event e where e.product.id = :productId")
    long countByProductId(@Param("productId") Long productId);
}
