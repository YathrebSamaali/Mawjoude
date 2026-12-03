package com.reco.productrecommendation.modules.session.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.session.dto.SessionDTO;
import com.reco.productrecommendation.modules.session.service.SessionService;
import com.reco.productrecommendation.modules.user.entity.User;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.NotBlank;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * SessionController - Gestion des sessions utilisateur
 * Sécurité : Authentification requise, vérification d'appartenance aux sessions
 */
@RestController
@RequestMapping("/api/sessions")
@Tag(name = "Sessions", description = "Gestion des sessions utilisateur")
@PreAuthorize("isAuthenticated()")
public class SessionController {

    @Autowired
    private SessionService sessionService;

    @PostMapping
    @Operation(summary = "Créer une nouvelle session")
    public ResponseEntity<ApiResponse<SessionDTO>> createSession(
            @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID de session") @RequestParam @NotBlank String sessionId) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        SessionDTO session = sessionService.createSession(sessionId, currentUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(session, "Session créée"));
    }

    @GetMapping("/{sessionId}")
    @Operation(summary = "Récupérer une session par son ID")
    public ResponseEntity<ApiResponse<SessionDTO>> getSession(
            @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID de la session") @PathVariable String sessionId) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        SessionDTO session = sessionService.getSessionBySessionId(sessionId);
        if (session != null && session.userId() != null && !session.userId().equals(currentUser.getId()) && 
            !currentUser.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette session ne vous appartient pas");
        }
        return ResponseEntity.ok(ApiResponse.success(session, "Session récupérée"));
    }

    @GetMapping("/user/active")
    @Operation(summary = "Récupérer les sessions actives de l'utilisateur connecté")
    public ResponseEntity<ApiResponse<List<SessionDTO>>> getActiveUserSessions(
            @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        List<SessionDTO> sessions = sessionService.getActiveUserSessions(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(sessions, "Sessions actives récupérées"));
    }

    @GetMapping("/user")
    @Operation(summary = "Récupérer toutes les sessions de l'utilisateur connecté")
    public ResponseEntity<ApiResponse<List<SessionDTO>>> getUserSessions(
            @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        List<SessionDTO> sessions = sessionService.getUserSessions(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(sessions, "Sessions récupérées"));
    }

    @GetMapping("/check-active")
    @Operation(summary = "Vérifier si une session est active")
    public ResponseEntity<ApiResponse<Boolean>> isSessionActive(
            @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID de la session") @RequestParam @NotBlank String sessionId) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        SessionDTO session = sessionService.getSessionBySessionId(sessionId);
        if (session != null && session.userId() != null && !session.userId().equals(currentUser.getId()) && 
            !currentUser.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette session ne vous appartient pas");
        }
        boolean active = sessionService.isSessionActive(sessionId);
        return ResponseEntity.ok(ApiResponse.success(active, "Vérification effectuée"));
    }

    @GetMapping("/duration")
    @Operation(summary = "Récupérer la durée d'une session")
    public ResponseEntity<ApiResponse<Long>> getSessionDuration(
            @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID de la session") @RequestParam @NotBlank String sessionId) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        SessionDTO session = sessionService.getSessionBySessionId(sessionId);
        if (session != null && session.userId() != null && !session.userId().equals(currentUser.getId()) && 
            !currentUser.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette session ne vous appartient pas");
        }
        long duration = sessionService.getSessionDuration(sessionId);
        return ResponseEntity.ok(ApiResponse.success(duration, "Durée en secondes"));
    }

    @GetMapping("/count-active")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Récupérer le nombre de sessions actives (Admin only)")
    public ResponseEntity<ApiResponse<Long>> getActiveSessionsCount() {
        long count = sessionService.getActiveSessions();
        return ResponseEntity.ok(ApiResponse.success(count, "Comptage effectué"));
    }

    @PatchMapping("/{sessionId}/end")
    @Operation(summary = "Terminer une session")
    public ResponseEntity<ApiResponse<SessionDTO>> endSession(
            @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID de la session") @PathVariable String sessionId) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        SessionDTO session = sessionService.getSessionBySessionId(sessionId);
        if (session != null && session.userId() != null && !session.userId().equals(currentUser.getId()) && 
            !currentUser.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette session ne vous appartient pas");
        }
        SessionDTO updated = sessionService.endSession(sessionId);
        return ResponseEntity.ok(ApiResponse.success(updated, "Session terminée"));
    }

    @PatchMapping("/{sessionId}/update-activity")
    @Operation(summary = "Mettre à jour la dernière activité d'une session")
    public ResponseEntity<ApiResponse<SessionDTO>> updateLastActivity(
            @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID de la session") @PathVariable String sessionId) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        SessionDTO session = sessionService.getSessionBySessionId(sessionId);
        if (session != null && session.userId() != null && !session.userId().equals(currentUser.getId()) && 
            !currentUser.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette session ne vous appartient pas");
        }
        SessionDTO updated = sessionService.updateLastActivity(sessionId);
        return ResponseEntity.ok(ApiResponse.success(updated, "Activité mise à jour"));
    }

    @PatchMapping("/user/terminate-all")
    @Operation(summary = "Terminer toutes les sessions actives de l'utilisateur connecté")
    public ResponseEntity<ApiResponse<String>> terminateAllUserSessions(
            @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        sessionService.terminateAllUserSessions(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(null, "Toutes les sessions terminées"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Supprimer une session (Admin only)")
    public ResponseEntity<ApiResponse<String>> deleteSession(
            @Parameter(description = "ID de la session (DB)") @PathVariable Long id) {
        sessionService.deleteSession(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Session supprimée"));
    }
}
