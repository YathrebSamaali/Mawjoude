package com.reco.productrecommendation.modules.search.mapper;

import com.reco.productrecommendation.modules.search.dto.SearchHistoryDTO;
import com.reco.productrecommendation.modules.search.entity.SearchHistory;
import org.springframework.stereotype.Component;

/**
 * Mapper pour convertir entre SearchHistory Entity et SearchHistoryDTO
 * Respecte l'architecture propre : Controller → DTO → Mapper → Service → Entity → Repository
 */
@Component
public class SearchHistoryMapper {

    /**
     * Convertit une Entity SearchHistory en DTO SearchHistoryDTO
     * @param searchHistory Entity SearchHistory
     * @return SearchHistoryDTO
     */
    public SearchHistoryDTO toDTO(SearchHistory searchHistory) {
        if (searchHistory == null) {
            return null;
        }
        
        return new SearchHistoryDTO(
            searchHistory.getId(),
            searchHistory.getUser() != null ? searchHistory.getUser().getId() : null,
            searchHistory.getSearchQuery(),
            searchHistory.getCreatedAt()
        );
    }

    /**
     * Convertit un DTO SearchHistoryDTO en Entity SearchHistory
     * Note: N'inclut pas l'entité User pour éviter les dépendances circulaires
     * Le service se chargera de le configurer
     * @param dto SearchHistoryDTO
     * @return SearchHistory Entity
     */
    public SearchHistory toEntity(SearchHistoryDTO dto) {
        if (dto == null) {
            return null;
        }

        SearchHistory searchHistory = new SearchHistory();
        searchHistory.setId(dto.id());
        searchHistory.setSearchQuery(dto.searchQuery());
        searchHistory.setCreatedAt(dto.createdAt());

        return searchHistory;
    }

}
