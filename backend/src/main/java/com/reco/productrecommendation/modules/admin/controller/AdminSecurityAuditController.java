package com.reco.productrecommendation.modules.admin.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.admin.audit.entity.AdminAuditLog;
import com.reco.productrecommendation.modules.admin.audit.repository.AdminAuditLogRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@Tag(name = "Admin Security Audit", description = "Consultation des logs et des actions sensibles de l'administration")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminSecurityAuditController {

    private final AdminAuditLogRepository adminAuditLogRepository;

    public AdminSecurityAuditController(AdminAuditLogRepository adminAuditLogRepository) {
        this.adminAuditLogRepository = adminAuditLogRepository;
    }

    @GetMapping("/security/logs")
    @Operation(summary = "Consulter les logs importants du système", description = "Retourne les événements d'audit de manière paginée et triée par date récente")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Logs récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Page<AdminAuditLog>>> getAdminLogs(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Filtrer par statut") @RequestParam(required = false) String status) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<AdminAuditLog> logs;

        if (status != null && !status.isBlank()) {
            logs = adminAuditLogRepository.findByStatusOrderByCreatedAtDesc(status, pageable);
        } else {
            logs = adminAuditLogRepository.findAll(pageable);
        }

        return ResponseEntity.ok(ApiResponse.success(logs, "Logs système récupérés"));
    }

    @GetMapping("/security/actions")
    @Operation(summary = "Connaître les actions importantes réalisées par les administrateurs", description = "Expose le journal des actions d'audit produit par les services d'administration")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Actions récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Page<AdminAuditLog>>> getAdminActions(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Filtrer par action") @RequestParam(required = false) String action) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<AdminAuditLog> actions;

        if (action != null && !action.isBlank()) {
            actions = adminAuditLogRepository.findByActionOrderByCreatedAtDesc(action, pageable);
        } else {
            actions = adminAuditLogRepository.findAll(pageable);
        }

        return ResponseEntity.ok(ApiResponse.success(actions, "Actions administrateur récupérées"));
    }
}
