package com.reco.productrecommendation.modules.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.Map;

@Schema(description = "DTO des préférences utilisateur")
public record UserPreferencesDTO(
    @Schema(description = "Préférences utilisateur")
    Map<String, String> preferences
) {}