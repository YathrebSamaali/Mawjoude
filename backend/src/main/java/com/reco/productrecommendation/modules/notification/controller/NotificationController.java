package com.reco.productrecommendation.modules.notification.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.notification.dto.NotificationRequestDTO;
import com.reco.productrecommendation.modules.notification.dto.NotificationResponseDTO;
import com.reco.productrecommendation.modules.notification.service.NotificationService;
import com.reco.productrecommendation.modules.user.entity.User;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@Tag(name = "Notifications", description = "Gestion des notifications utilisateurs")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Créer une notification (Admin only)", description = "Permet à l'administrateur de créer une notification pour un utilisateur")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Notification créée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<NotificationResponseDTO>> createNotification(
            @Parameter(description = "Détails de la notification", required = true) @Valid @RequestBody NotificationRequestDTO requestDTO) {
        NotificationResponseDTO response = notificationService.createNotification(requestDTO);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(response, "Notification créée avec succès"));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Récupérer une notification par ID", description = "Retourne les détails d'une notification spécifique")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Notification récupérée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Cette notification ne vous appartient pas"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Notification non trouvée")
    })
    public ResponseEntity<ApiResponse<NotificationResponseDTO>> getNotificationById(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID de la notification", required = true) @PathVariable Long id) {
        NotificationResponseDTO response = notificationService.getNotificationById(currentUser, id);
        return ResponseEntity.ok(ApiResponse.success(response, "Notification récupérée"));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("#userId == authentication.principal.id or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Récupérer toutes les notifications d'un utilisateur")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Notifications utilisateur récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé")
    })
    public ResponseEntity<ApiResponse<Page<NotificationResponseDTO>>> getNotificationsForUser(
            @Parameter(description = "ID de l'utilisateur") @PathVariable Long userId,
            @Parameter(description = "Numéro de page") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        PageRequest pageable = PageRequest.of(page, size);
        Page<NotificationResponseDTO> response = notificationService.getNotificationsForUser(userId, pageable);
        return ResponseEntity.ok(ApiResponse.success(response, "Notifications utilisateur récupérées"));
    }

    @GetMapping("/user/{userId}/unread")
    @PreAuthorize("#userId == authentication.principal.id or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Récupérer les notifications non lues d'un utilisateur")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Notifications non lues récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé")
    })
    public ResponseEntity<ApiResponse<Page<NotificationResponseDTO>>> getUnreadNotificationsForUser(
            @Parameter(description = "ID de l'utilisateur") @PathVariable Long userId,
            @Parameter(description = "Numéro de page") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        PageRequest pageable = PageRequest.of(page, size);
        Page<NotificationResponseDTO> response = notificationService.getUnreadNotificationsForUser(userId, pageable);
        return ResponseEntity.ok(ApiResponse.success(response, "Notifications non lues récupérées"));
    }

    @GetMapping("/user/{userId}/unread/count")
    @PreAuthorize("#userId == authentication.principal.id or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Récupérer le nombre de notifications non lues", description = "Compte le nombre de notifications non lues d'un utilisateur")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Nombre de notifications non lues récupéré"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé")
    })
    public ResponseEntity<ApiResponse<Long>> countUnreadNotifications(
            @Parameter(description = "ID de l'utilisateur", required = true) @PathVariable Long userId) {
        long count = notificationService.countUnreadNotifications(userId);
        return ResponseEntity.ok(ApiResponse.success(count, "Nombre de notifications non lues"));
    }

    @PatchMapping("/{id}/read")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Marquer une notification comme lue", description = "Marque une notification spécifique comme lue")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Notification marquée comme lue avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Cette notification ne vous appartient pas"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Notification non trouvée")
    })
    public ResponseEntity<ApiResponse<NotificationResponseDTO>> markAsRead(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID de la notification", required = true) @PathVariable Long id) {
        NotificationResponseDTO updated = notificationService.markAsRead(currentUser, id);
        return ResponseEntity.ok(ApiResponse.success(updated, "Notification marquée comme lue"));
    }

    @PatchMapping("/user/{userId}/read-all")
    @PreAuthorize("#userId == authentication.principal.id or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Marquer toutes les notifications d'un utilisateur comme lues", description = "Marque toutes les notifications d'un utilisateur comme lues en une seule opération")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Toutes les notifications ont été marquées comme lues"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé")
    })
    public ResponseEntity<ApiResponse<String>> markAllAsRead(
            @Parameter(description = "ID de l'utilisateur", required = true) @PathVariable Long userId) {
        notificationService.markAllAsRead(userId);
        return ResponseEntity.ok(ApiResponse.success(null, "Toutes les notifications ont été marquées comme lues"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Supprimer une notification", description = "Supprime définitivement une notification")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Notification supprimée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Cette notification ne vous appartient pas"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Notification non trouvée")
    })
    public ResponseEntity<ApiResponse<String>> deleteNotification(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID de la notification", required = true) @PathVariable Long id) {
        notificationService.deleteNotification(currentUser, id);
        return ResponseEntity.ok(ApiResponse.success(null, "Notification supprimée"));
    }
}
