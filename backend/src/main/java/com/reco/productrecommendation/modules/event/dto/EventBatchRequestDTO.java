package com.reco.productrecommendation.modules.event.dto;

import java.util.List;

public record EventBatchRequestDTO(List<EventRequestDTO> events) {}
