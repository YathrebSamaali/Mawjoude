package com.reco.productrecommendation.modules.search.repository;

import com.reco.productrecommendation.modules.search.entity.SearchHistory;
import com.reco.productrecommendation.modules.user.entity.User;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * SearchHistoryRepository - Manage search history queries
 */
@Repository
public interface SearchHistoryRepository extends JpaRepository<SearchHistory, Long> {
    
    @Query("SELECT s FROM SearchHistory s WHERE s.user.id = :userId ORDER BY s.createdAt DESC")
    List<SearchHistory> findByUser_IdOrderByCreatedAtDesc(@Param("userId") Long userId);
    
    List<SearchHistory> findBySearchQueryContainingIgnoreCase(String query);

    @Query("SELECT s FROM SearchHistory s WHERE s.user.id = :userId ORDER BY s.createdAt DESC")
    List<SearchHistory> findRecentSearches(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT s.searchQuery, COUNT(s) as queryCount FROM SearchHistory s GROUP BY s.searchQuery ORDER BY queryCount DESC")
    List<Object[]> findMostPopularSearches(Pageable pageable);

    @Modifying
    @Query("DELETE FROM SearchHistory s WHERE s.user.id = :userId")
    void deleteByUserId(@Param("userId") Long userId);

    @Query("SELECT COUNT(s) FROM SearchHistory s WHERE s.user.id = :userId")
    long countByUserId(@Param("userId") Long userId);

    List<SearchHistory> findByUser(User user);

    Page<SearchHistory> findByUser(User user, Pageable pageable);

    List<SearchHistory> findByUserAndCreatedAtBetween(User user, LocalDateTime startDate, LocalDateTime endDate);

    long countByUser(User user);

    // Convenience delete by entity reference (used by service)
    void deleteByUser(User user);

    List<SearchHistory> findByUserAndSearchQuery(User user, String searchTerm);
}
