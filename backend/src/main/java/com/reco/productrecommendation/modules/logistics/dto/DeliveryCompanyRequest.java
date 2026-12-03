package com.reco.productrecommendation.modules.logistics.dto;

import jakarta.validation.constraints.NotBlank;

public record DeliveryCompanyRequest(@NotBlank String name, String phone, String email, String apiBaseUrl) {}