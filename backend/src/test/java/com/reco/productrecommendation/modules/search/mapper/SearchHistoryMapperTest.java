package com.reco.productrecommendation.modules.search.mapper;

import com.reco.productrecommendation.modules.search.dto.SearchHistoryDTO;
import com.reco.productrecommendation.modules.search.entity.SearchHistory;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

class SearchHistoryMapperTest {

    private final SearchHistoryMapper mapper = new SearchHistoryMapper();

    @Test
    void toEntity_shouldPreserveCreatedAtAndSearchQuery() {
        LocalDateTime createdAt = LocalDateTime.of(2026, 5, 25, 12, 0);
        SearchHistoryDTO dto = new SearchHistoryDTO(42L, 7L, "smartphone 5g", createdAt);

        SearchHistory entity = mapper.toEntity(dto);

        assertThat(entity.getId()).isEqualTo(42L);
        assertThat(entity.getSearchQuery()).isEqualTo("smartphone 5g");
        assertThat(entity.getCreatedAt()).isEqualTo(createdAt);
    }
}
