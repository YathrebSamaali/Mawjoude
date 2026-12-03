package com.reco.productrecommendation.modules.logistics.service;

import com.reco.productrecommendation.modules.logistics.dto.DeliveryCompanyRequest;
import com.reco.productrecommendation.modules.logistics.entity.DeliveryCompany;
import com.reco.productrecommendation.modules.logistics.repository.DeliveryCompanyRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class DeliveryCompanyService {
    private final DeliveryCompanyRepository repository;

    public DeliveryCompanyService(DeliveryCompanyRepository repository) { this.repository = repository; }

    @Transactional(readOnly = true)
    public List<DeliveryCompany> list() { return repository.findAll(Sort.by("name").ascending()); }

    public DeliveryCompany create(DeliveryCompanyRequest request) {
        DeliveryCompany company = new DeliveryCompany();
        company.setName(request.name());
        company.setPhone(request.phone());
        company.setEmail(request.email());
        company.setApiBaseUrl(request.apiBaseUrl());
        return repository.save(company);
    }

    public DeliveryCompany setActive(Long id, boolean active) {
        DeliveryCompany company = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Transporteur introuvable: " + id));
        company.setActive(active);
        return repository.save(company);
    }
}