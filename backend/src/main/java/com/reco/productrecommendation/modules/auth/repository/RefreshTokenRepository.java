package com.reco.productrecommendation.modules.auth.repository;

import com.reco.productrecommendation.modules.auth.entity.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.Instant;
import java.util.Optional;

@Repository
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    Optional<RefreshToken> findByTokenHash(String tokenHash);

    void deleteAllByExpiresAtBefore(Instant now);

    default void revokeByTokenHash(String tokenHash) {
        findByTokenHash(tokenHash).ifPresent(refreshToken -> {
            refreshToken.revoke();
            save(refreshToken);
        });
    }
}