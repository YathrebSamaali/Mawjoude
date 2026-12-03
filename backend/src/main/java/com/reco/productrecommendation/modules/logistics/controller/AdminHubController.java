package com.reco.productrecommendation.modules.logistics.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.admin.entity.Admin;
import com.reco.productrecommendation.modules.logistics.dto.HubReceptionRequest;
import com.reco.productrecommendation.modules.logistics.dto.HubReceptionResponse;
import com.reco.productrecommendation.modules.logistics.service.HubReceptionService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/hub")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminHubController {

    private final HubReceptionService receptionService;

    public AdminHubController(HubReceptionService receptionService) {
        this.receptionService = receptionService;
    }

    @GetMapping("/receptions")
    public ResponseEntity<ApiResponse<Page<HubReceptionResponse>>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<HubReceptionResponse> result = receptionService.list(PageRequest.of(page, size))
                .map(HubReceptionResponse::from);
        return ResponseEntity.ok(ApiResponse.success(result, "Réceptions du hub récupérées"));
    }

    @GetMapping("/receptions/{sellerOrderId}")
    public ResponseEntity<ApiResponse<HubReceptionResponse>> get(@PathVariable Long sellerOrderId) {
        return ResponseEntity.ok(ApiResponse.success(
                HubReceptionResponse.from(receptionService.getBySellerOrder(sellerOrderId)),
                "Réception récupérée"));
    }

    @PostMapping("/receptions/{sellerOrderId}/confirm")
    public ResponseEntity<ApiResponse<HubReceptionResponse>> confirm(
            @PathVariable Long sellerOrderId,
            @AuthenticationPrincipal Admin admin,
            @Valid @RequestBody HubReceptionRequest request) {
        HubReceptionResponse response = HubReceptionResponse.from(
                receptionService.confirm(sellerOrderId, admin.getId(), request));
        return ResponseEntity.ok(ApiResponse.success(response, "Réception confirmée au hub"));
    }

    @GetMapping("/orders/{orderId}/readiness")
    public ResponseEntity<ApiResponse<Boolean>> readiness(@PathVariable Long orderId) {
        return ResponseEntity.ok(ApiResponse.success(
                receptionService.isOrderReadyForDelivery(orderId),
                "État de préparation logistique calculé"));
    }
}