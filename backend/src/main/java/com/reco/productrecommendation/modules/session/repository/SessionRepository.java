package com.reco.productrecommendation.modules.session.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.reco.productrecommendation.modules.session.entity.Session;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SessionRepository extends JpaRepository<Session, Long> {
    Optional<Session> findBySessionId(String sessionId);
    
    @Query("SELECT s FROM Session s WHERE s.user.id = :userId")
    List<Session> findByUser_Id(@Param("userId") Long userId);
    
    List<Session> findByLastActivityAfter(LocalDateTime lastActivity);
    
    @Query("SELECT s FROM Session s WHERE s.user.id = :userId AND s.active = :active")
    List<Session> findByUser_IdAndActive(@Param("userId") Long userId, @Param("active") boolean b);
    
    @Query("SELECT COUNT(s) FROM Session s WHERE s.active = :active")
    long countByActive(@Param("active") boolean b);
}
