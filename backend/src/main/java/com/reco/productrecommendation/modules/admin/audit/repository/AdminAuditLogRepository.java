package com.reco.productrecommendation.modules.admin.audit.repository;

import com.reco.productrecommendation.modules.admin.audit.entity.AdminAuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AdminAuditLogRepository extends JpaRepository<AdminAuditLog, Long> {

    Page<AdminAuditLog> findByAdminIdOrderByCreatedAtDesc(Long adminId, Pageable pageable);

    Page<AdminAuditLog> findByActionOrderByCreatedAtDesc(String action, Pageable pageable);

    Page<AdminAuditLog> findByStatusOrderByCreatedAtDesc(String status, Pageable pageable);

    Page<AdminAuditLog> findByEntityTypeAndEntityIdOrderByCreatedAtDesc(String entityType, Long entityId, Pageable pageable);

    @Query("SELECT a FROM AdminAuditLog a WHERE a.createdAt >= :startDate ORDER BY a.createdAt DESC")
    List<AdminAuditLog> findRecentLogs(@Param("startDate") LocalDateTime startDate);

    @Query("SELECT a FROM AdminAuditLog a WHERE a.adminEmail = :email AND a.createdAt >= :startDate ORDER BY a.createdAt DESC")
    List<AdminAuditLog> findRecentLogsByAdmin(@Param("email") String email, @Param("startDate") LocalDateTime startDate);

    @Query("SELECT COUNT(a) FROM AdminAuditLog a WHERE a.action = :action AND a.createdAt >= :startDate")
    long countByActionSince(@Param("action") String action, @Param("startDate") LocalDateTime startDate);

    @Query("SELECT a FROM AdminAuditLog a WHERE a.status = 'FAILED' ORDER BY a.createdAt DESC")
    List<AdminAuditLog> findFailedLogs();
}