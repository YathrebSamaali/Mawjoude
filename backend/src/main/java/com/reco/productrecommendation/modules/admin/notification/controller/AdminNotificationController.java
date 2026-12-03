package com.reco.productrecommendation.modules.admin.notification.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.admin.entity.Admin;
import com.reco.productrecommendation.modules.admin.notification.dto.AdminNotificationResponseDTO;
import com.reco.productrecommendation.modules.admin.notification.dto.AdminNotificationSummaryDTO;
import com.reco.productrecommendation.modules.admin.notification.service.AdminNotificationService;
import com.reco.productrecommendation.modules.notification.dto.NotificationRequestDTO;
import com.reco.productrecommendation.modules.notification.dto.NotificationResponseDTO;
import com.reco.productrecommendation.modules.notification.enums.NotificationType;
import com.reco.productrecommendation.modules.vendor.notification.dto.VendorNotificationRequestDTO;
import com.reco.productrecommendation.modules.vendor.notification.dto.VendorNotificationResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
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
@RequestMapping("/api/admin/notifications")
@Tag(name = "Admin Notifications", description = "Gestion des notifications du tableau de bord administrateur")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminNotificationController {

    private final AdminNotificationService adminNotificationService;

    public AdminNotificationController(AdminNotificationService adminNotificationService) {
        this.adminNotificationService = adminNotificationService;
    }

    @GetMapping
    @Operation(summary = "Lister les notifications administrateur")
    public ResponseEntity<ApiResponse<Page<AdminNotificationResponseDTO>>> getNotifications(
            @AuthenticationPrincipal Admin admin,
            @RequestParam(required = false) NotificationType type,
            @RequestParam(required = false) Boolean read,
            @RequestParam(required = false, defaultValue = "") String search,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<AdminNotificationResponseDTO> response = adminNotificationService.getNotifications(admin, type, read, search, pageable);
        return ResponseEntity.ok(ApiResponse.success(response, "Notifications administrateur récupérées"));
    }

    @GetMapping("/latest")
    @Operation(summary = "Récupérer les dernières notifications administrateur")
    public ResponseEntity<ApiResponse<List<AdminNotificationResponseDTO>>> getLatestNotifications(
            @AuthenticationPrincipal Admin admin,
            @RequestParam(required = false, defaultValue = "5") int limit
    ) {
        List<AdminNotificationResponseDTO> response = adminNotificationService.getLatestNotifications(admin, limit);
        return ResponseEntity.ok(ApiResponse.success(response, "Dernières notifications récupérées"));
    }

    @GetMapping("/summary")
    @Operation(summary = "Récupérer le résumé des notifications administrateur")
    public ResponseEntity<ApiResponse<AdminNotificationSummaryDTO>> getSummary(
            @AuthenticationPrincipal Admin admin
    ) {
        AdminNotificationSummaryDTO summary = adminNotificationService.getSummary(admin);
        return ResponseEntity.ok(ApiResponse.success(summary, "Résumé des notifications récupéré"));
    }

    @PostMapping("/users/{userId}")
    @Operation(summary = "Envoyer une notification à un client depuis l'administration")
    public ResponseEntity<ApiResponse<NotificationResponseDTO>> sendNotificationToUser(
            @AuthenticationPrincipal Admin admin,
            @PathVariable Long userId,
            @Valid @RequestBody NotificationRequestDTO requestDTO
    ) {
        NotificationResponseDTO response = adminNotificationService.createNotificationForUser(userId, requestDTO);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(response, "Notification client créée avec succès"));
    }

    @PostMapping("/vendors/{vendorId}")
    @Operation(summary = "Envoyer une notification à un vendor depuis l'administration")
    public ResponseEntity<ApiResponse<VendorNotificationResponseDTO>> sendNotificationToVendor(
            @AuthenticationPrincipal Admin admin,
            @PathVariable Long vendorId,
            @Valid @RequestBody VendorNotificationRequestDTO requestDTO
    ) {
        VendorNotificationResponseDTO response = adminNotificationService.createNotificationForVendor(vendorId, requestDTO);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(response, "Notification vendor créée avec succès"));
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Marquer une notification administrateur comme lue")
    public ResponseEntity<ApiResponse<AdminNotificationResponseDTO>> markAsRead(
            @AuthenticationPrincipal Admin admin,
            @Parameter(description = "ID de la notification") @PathVariable Long id
    ) {
        AdminNotificationResponseDTO response = adminNotificationService.markAsRead(admin, id);
        return ResponseEntity.ok(ApiResponse.success(response, "Notification marquée comme lue"));
    }

    @PatchMapping("/read-all")
    @Operation(summary = "Marquer toutes les notifications administrateur comme lues")
    public ResponseEntity<ApiResponse<String>> markAllAsRead(
            @AuthenticationPrincipal Admin admin
    ) {
        adminNotificationService.markAllAsRead(admin);
        return ResponseEntity.ok(ApiResponse.success(null, "Toutes les notifications ont été marquées comme lues"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer une notification administrateur")
    public ResponseEntity<ApiResponse<String>> deleteNotification(
            @AuthenticationPrincipal Admin admin,
            @Parameter(description = "ID de la notification") @PathVariable Long id
    ) {
        adminNotificationService.deleteNotification(admin, id);
        return ResponseEntity.ok(ApiResponse.success(null, "Notification supprimée"));
    }
}
