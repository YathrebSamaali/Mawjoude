package com.reco.productrecommendation.modules.recommendation.dto;

import java.util.List;

public record RecommendationResponse(List<RecommendationItem> recommendations) {}