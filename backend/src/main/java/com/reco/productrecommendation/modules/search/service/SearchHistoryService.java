package com.reco.productrecommendation.modules.search.service;

import com.reco.productrecommendation.exceptions.ResourceNotFoundException;
import com.reco.productrecommendation.modules.search.dto.SearchHistoryDTO;
import com.reco.productrecommendation.modules.search.entity.SearchHistory;
import com.reco.productrecommendation.modules.search.mapper.SearchHistoryMapper;
import com.reco.productrecommendation.modules.search.repository.SearchHistoryRepository;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * SearchHistoryService - Gestion de l'historique de recherche
 * Utilisé pour les recommandations basées sur les termes recherchés
 */
@Service
@Transactional
public class SearchHistoryService {

    @Autowired
    private SearchHistoryRepository searchHistoryRepository;

    @Autowired
    private UserRepositoryPort userRepository;

    @Autowired
    private SearchHistoryMapper searchHistoryMapper;

    /**
     * Enregistre une recherche
     */
    public SearchHistoryDTO recordSearch(Long userId, String searchTerm) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        SearchHistory searchHistory = new SearchHistory(user, searchTerm);
        SearchHistory savedSearch = searchHistoryRepository.save(searchHistory);
        return searchHistoryMapper.toDTO(savedSearch);
    }

    /**
     * Récupère l'historique de recherche d'un utilisateur
     */
    public List<SearchHistoryDTO> getUserSearchHistory(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return searchHistoryRepository.findByUser(user).stream()
                .map(searchHistoryMapper::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Récupère l'historique de recherche avec pagination
     */
    public Page<SearchHistoryDTO> getUserSearchHistoryPageable(Long userId, Pageable pageable) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return searchHistoryRepository.findByUser(user, pageable)
                .map(searchHistoryMapper::toDTO);
    }

    /**
     * Récupère une recherche par ID
     */
    public SearchHistoryDTO getSearchById(Long id) {
        SearchHistory searchHistory = searchHistoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Recherche non trouvée avec l'ID: " + id));
        return searchHistoryMapper.toDTO(searchHistory);
    }

    /**
     * Supprime une recherche
     */
    public void deleteSearch(Long id) {
        SearchHistory searchHistory = searchHistoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Recherche non trouvée avec l'ID: " + id));
        searchHistoryRepository.delete(searchHistory);
    }

    /**
     * Met à jour une recherche existante
     */
    public SearchHistoryDTO updateSearch(Long id, String searchTerm) {
        SearchHistory searchHistory = searchHistoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Recherche non trouvée avec l'ID: " + id));
        searchHistory.setSearchQuery(searchTerm);
        SearchHistory updatedSearch = searchHistoryRepository.save(searchHistory);
        return searchHistoryMapper.toDTO(updatedSearch);
    }

    /**
     * Vide l'historique de recherche d'un utilisateur
     */
    public void clearUserSearchHistory(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        searchHistoryRepository.deleteByUser(user);
    }

    /**
     * Récupère les recherches les plus populaires
     */
    public List<SearchHistoryDTO> getPopularSearches(Pageable pageable) {
        return searchHistoryRepository.findAll(pageable).stream()
                .map(searchHistoryMapper::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Récupère les recherches d'une plage de temps
     */
    public List<SearchHistoryDTO> getSearchesByTimeRange(Long userId, LocalDateTime startDate, LocalDateTime endDate) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return searchHistoryRepository.findByUserAndCreatedAtBetween(user, startDate, endDate).stream()
                .map(searchHistoryMapper::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Récupère le nombre de recherches d'un utilisateur
     */
    public long getSearchCount(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return searchHistoryRepository.countByUser(user);
    }

    /**
     * Recherche par terme spécifique
     */
    public List<SearchHistoryDTO> searchByTerm(Long userId, String searchTerm) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return searchHistoryRepository.findByUserAndSearchQuery(user, searchTerm).stream()
                .map(searchHistoryMapper::toDTO)
                .collect(Collectors.toList());
    }
}
