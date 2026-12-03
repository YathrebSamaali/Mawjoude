package com.reco.productrecommendation.modules.logistics.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.logistics.dto.CreateDeliveryRequest;
import com.reco.productrecommendation.modules.logistics.dto.DeliveryResponse;
import com.reco.productrecommendation.modules.logistics.service.DeliveryService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/deliveries")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminDeliveryController {
    private final DeliveryService deliveryService;

    public AdminDeliveryController(DeliveryService deliveryService) { this.deliveryService = deliveryService; }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<DeliveryResponse>>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                deliveryService.list(PageRequest.of(page, size)).map(DeliveryResponse::from),
                "Livraisons récupérées"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DeliveryResponse>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(DeliveryResponse.from(deliveryService.getById(id)), "Livraison récupérée"));
    }

    @GetMapping("/failed")
    public ResponseEntity<ApiResponse<Page<DeliveryResponse>>> listFailed(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                deliveryService.listFailed(PageRequest.of(page, size)).map(DeliveryResponse::from),
                "Livraisons échouées récupérées"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<DeliveryResponse>> create(@RequestParam Long orderId,
                                                                 @Valid @RequestBody CreateDeliveryRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.created(
                DeliveryResponse.from(deliveryService.create(orderId, request)), "Livraison créée"));
    }

    @PatchMapping("/{id}/carrier")
    public ResponseEntity<ApiResponse<DeliveryResponse>> assignCarrier(@PathVariable Long id,
                                                                         @RequestParam Long deliveryCompanyId) {
        return ResponseEntity.ok(ApiResponse.success(
                DeliveryResponse.from(deliveryService.assignCarrier(id, deliveryCompanyId)),
                "Transporteur attribué"));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<DeliveryResponse>> cancel(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(DeliveryResponse.from(deliveryService.cancel(id)), "Livraison annulée"));
    }

    @PostMapping("/{id}/return")
    public ResponseEntity<ApiResponse<DeliveryResponse>> markReturned(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                DeliveryResponse.from(deliveryService.markReturned(id)),
                "Retour de livraison enregistré"));
    }
}