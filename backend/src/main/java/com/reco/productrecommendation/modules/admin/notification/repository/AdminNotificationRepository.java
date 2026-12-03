package com.reco.productrecommendation.modules.admin.notification.repository;

import com.reco.productrecommendation.modules.admin.entity.Admin;
import com.reco.productrecommendation.modules.admin.notification.entity.AdminNotification;
import com.reco.productrecommendation.modules.notification.enums.NotificationType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AdminNotificationRepository extends JpaRepository<AdminNotification, Long> {

    @Query("SELECT n FROM AdminNotification n " +
            "WHERE n.admin = :admin " +
            "AND (:type IS NULL OR n.type = :type) " +
            "AND (:readStatus IS NULL OR n.read = :readStatus) " +
            "AND ((:search IS NULL OR :search = '') " +
            "OR LOWER(n.title) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(n.message) LIKE LOWER(CONCAT('%', :search, '%'))) " +
            "ORDER BY n.createdAt DESC")
    Page<AdminNotification> search(
            @Param("admin") Admin admin,
            @Param("type") NotificationType type,
            @Param("readStatus") Boolean readStatus,
            @Param("search") String search,
            Pageable pageable
    );

    List<AdminNotification> findTop5ByAdminOrderByCreatedAtDesc(Admin admin);

    long countByAdminAndReadFalse(Admin admin);

    long countByAdminAndType(Admin admin, NotificationType type);

    List<AdminNotification> findByAdminAndReadFalse(Admin admin);
}
