package com.reco.productrecommendation.modules.admin.repository;

import com.reco.productrecommendation.modules.admin.entity.AdminRefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AdminRefreshTokenRepository extends JpaRepository<AdminRefreshToken, Long> {

    Optional<AdminRefreshToken> findByToken(String token);

    List<AdminRefreshToken> findByAdminIdAndRevokedFalseAndExpiresAtAfter(Long adminId, LocalDateTime now);

    void deleteByExpiresAtBefore(LocalDateTime now);

    void deleteByAdminId(Long adminId);

    @Modifying
    @Transactional
    @Query("UPDATE AdminRefreshToken t SET t.revoked = true, t.revokedAt = :now, t.revocationReason = :reason WHERE t.adminId = :adminId AND t.revoked = false")
    int revokeAllByAdminId(@Param("adminId") Long adminId, @Param("now") LocalDateTime now, @Param("reason") String reason);
}