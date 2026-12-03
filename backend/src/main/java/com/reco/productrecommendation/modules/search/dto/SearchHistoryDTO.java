package com.reco.productrecommendation.modules.search.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

@Schema(description = "DTO de l'historique de recherche")
public record SearchHistoryDTO(
    @Schema(description = "ID de l'historique", example = "120")
    Long id,

    @Schema(description = "ID de l'utilisateur", example = "101")
    Long userId,

    @Schema(description = "Requête de recherche", example = "smartphone 5g")
    String searchQuery,

    @Schema(description = "Date de la recherche")
    LocalDateTime createdAt
) {}
