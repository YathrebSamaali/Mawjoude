package com.reco.productrecommendation.modules.logistics.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.logistics.dto.DeliveryCompanyRequest;
import com.reco.productrecommendation.modules.logistics.dto.DeliveryCompanyResponse;
import com.reco.productrecommendation.modules.logistics.service.DeliveryCompanyService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/delivery-companies")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminDeliveryCompanyController {
    private final DeliveryCompanyService companyService;

    public AdminDeliveryCompanyController(DeliveryCompanyService companyService) { this.companyService = companyService; }

    @GetMapping
    public ResponseEntity<ApiResponse<java.util.List<DeliveryCompanyResponse>>> list() {
        return ResponseEntity.ok(ApiResponse.success(companyService.list().stream()
                .map(DeliveryCompanyResponse::from).toList(), "Transporteurs récupérés"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<DeliveryCompanyResponse>> create(@Valid @RequestBody DeliveryCompanyRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.created(
                DeliveryCompanyResponse.from(companyService.create(request)), "Transporteur créé"));
    }

    @PatchMapping("/{id}/active")
    public ResponseEntity<ApiResponse<DeliveryCompanyResponse>> setActive(@PathVariable Long id,
                                                                           @RequestParam boolean active) {
        return ResponseEntity.ok(ApiResponse.success(
                DeliveryCompanyResponse.from(companyService.setActive(id, active)),
                "Statut du transporteur mis à jour"));
    }
}