package com.reco.productrecommendation.modules.vendor.notification.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.notification.enums.NotificationType;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import com.reco.productrecommendation.modules.vendor.notification.dto.VendorNotificationResponseDTO;
import com.reco.productrecommendation.modules.vendor.notification.dto.VendorNotificationSummaryDTO;
import com.reco.productrecommendation.modules.vendor.notification.service.VendorNotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vendors/notifications")
@Tag(name = "Vendor Notifications", description = "Gestion des notifications du tableau de bord vendeur")
@PreAuthorize("hasAuthority('ROLE_VENDOR')")
public class VendorNotificationController {

    private final VendorNotificationService vendorNotificationService;

    public VendorNotificationController(VendorNotificationService vendorNotificationService) {
        this.vendorNotificationService = vendorNotificationService;
    }

    @GetMapping
    @Operation(summary = "Lister les notifications vendeur")
    public ResponseEntity<ApiResponse<Page<VendorNotificationResponseDTO>>> getNotifications(
            @AuthenticationPrincipal Vendor vendor,
            @RequestParam(required = false) NotificationType type,
            @RequestParam(required = false) Boolean read,
            @RequestParam(required = false, defaultValue = "") String search,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<VendorNotificationResponseDTO> response = vendorNotificationService.getNotifications(vendor, type, read, search, pageable);
        return ResponseEntity.ok(ApiResponse.success(response, "Notifications vendeur récupérées"));
    }

    @GetMapping("/latest")
    @Operation(summary = "Récupérer les dernières notifications vendeur")
    public ResponseEntity<ApiResponse<List<VendorNotificationResponseDTO>>> getLatestNotifications(
            @AuthenticationPrincipal Vendor vendor,
            @RequestParam(required = false, defaultValue = "5") int limit
    ) {
        List<VendorNotificationResponseDTO> response = vendorNotificationService.getLatestNotifications(vendor, limit);
        return ResponseEntity.ok(ApiResponse.success(response, "Dernières notifications récupérées"));
    }

    @GetMapping("/summary")
    @Operation(summary = "Récupérer le résumé des notifications vendeur")
    public ResponseEntity<ApiResponse<VendorNotificationSummaryDTO>> getSummary(
            @AuthenticationPrincipal Vendor vendor
    ) {
        VendorNotificationSummaryDTO summary = vendorNotificationService.getSummary(vendor);
        return ResponseEntity.ok(ApiResponse.success(summary, "Résumé des notifications récupéré"));
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Marquer une notification vendeur comme lue")
    public ResponseEntity<ApiResponse<VendorNotificationResponseDTO>> markAsRead(
            @AuthenticationPrincipal Vendor vendor,
            @Parameter(description = "ID de la notification") @PathVariable Long id
    ) {
        VendorNotificationResponseDTO response = vendorNotificationService.markAsRead(id, vendor);
        return ResponseEntity.ok(ApiResponse.success(response, "Notification marquée comme lue"));
    }

    @PostMapping("/mark-all-read")
    @Operation(summary = "Marquer toutes les notifications vendeur comme lues")
    public ResponseEntity<ApiResponse<String>> markAllAsRead(
            @AuthenticationPrincipal Vendor vendor
    ) {
        vendorNotificationService.markAllAsRead(vendor);
        return ResponseEntity.ok(ApiResponse.success(null, "Toutes les notifications ont été marquées comme lues"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer une notification vendeur")
    public ResponseEntity<ApiResponse<String>> deleteNotification(
            @AuthenticationPrincipal Vendor vendor,
            @Parameter(description = "ID de la notification") @PathVariable Long id
    ) {
        vendorNotificationService.deleteNotification(id, vendor);
        return ResponseEntity.ok(ApiResponse.success(null, "Notification supprimée"));
    }
}