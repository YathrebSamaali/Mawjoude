package com.reco.productrecommendation.modules.logistics.dto;

import com.reco.productrecommendation.modules.logistics.entity.DeliveryCompany;

public record DeliveryCompanyResponse(Long id, String name, String phone, String email,
                                      String apiBaseUrl, boolean active) {
    public static DeliveryCompanyResponse from(DeliveryCompany company) {
        return new DeliveryCompanyResponse(company.getId(), company.getName(), company.getPhone(),
                company.getEmail(), company.getApiBaseUrl(), company.isActive());
    }
}