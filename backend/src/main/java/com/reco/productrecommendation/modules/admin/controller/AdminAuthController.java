package com.reco.productrecommendation.modules.admin.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.admin.dto.AdminAuthResponseDTO;
import com.reco.productrecommendation.modules.admin.dto.AdminProfileDTO;
import com.reco.productrecommendation.modules.admin.dto.AdminProfileUpdateDTO;
import com.reco.productrecommendation.modules.admin.dto.ChangePasswordDTO;
import com.reco.productrecommendation.modules.admin.entity.Admin;
import com.reco.productrecommendation.modules.admin.repository.AdminRepository;
import com.reco.productrecommendation.modules.admin.service.AdminAuthService;
import com.reco.productrecommendation.modules.admin.audit.service.AdminAuditService;
import com.reco.productrecommendation.modules.auth.dto.LoginRequestDTO;
import com.reco.productrecommendation.modules.auth.exception.InvalidCredentialsException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/auth")
@Tag(name = "Admin Authentication", description = "Authentification et gestion des sessions admin")
public class AdminAuthController {

    private final AdminAuthService adminAuthService;
    private final AdminAuditService auditService;
    private final AdminRepository adminRepository;

    public AdminAuthController(AdminAuthService adminAuthService, AdminAuditService auditService, AdminRepository adminRepository) {
        this.adminAuthService = adminAuthService;
        this.auditService = auditService;
        this.adminRepository = adminRepository;
    }

    @PostMapping("/login")
    @Operation(summary = "Connexion admin avec génération de tokens", description = "Authentifie un administrateur et génère les tokens JWT dans le corps de la réponse")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Connexion réussie, tokens générés dans la réponse"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Email ou mot de passe incorrect"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Compte admin désactivé ou banni")
    })
    public ResponseEntity<ApiResponse<AdminAuthResponseDTO>> login(
            @Parameter(description = "Identifiants de connexion", required = true) @Valid @RequestBody LoginRequestDTO loginRequest,
            HttpServletRequest request) {
        try {
            AdminAuthResponseDTO authResponse = adminAuthService.login(loginRequest);
            auditService.logLogin(loginRequest.email(), true, request);
            return ResponseEntity.ok(ApiResponse.success(authResponse, "Connexion réussie"));
        } catch (InvalidCredentialsException e) {
            auditService.logLogin(loginRequest.email(), false, request);
            throw e;
        }
    }

    @PostMapping("/refresh")
    @Operation(summary = "Rafraîchir le token JWT avec refresh token", description = "Renouvelle le token d'accès en utilisant le refresh token")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Token rafraîchi avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Refresh token invalide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Refresh token expiré ou révoqué")
    })
    public ResponseEntity<ApiResponse<AdminAuthResponseDTO>> refreshToken(
            @RequestBody com.reco.productrecommendation.modules.auth.dto.RefreshTokenDTO refreshRequest,
            HttpServletRequest request) {
        if (refreshRequest.refreshToken() == null || refreshRequest.refreshToken().isBlank()) {
            return ResponseEntity.status(org.springframework.http.HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("Refresh token manquant", org.springframework.http.HttpStatus.UNAUTHORIZED.value()));
        }
        try {
            AdminAuthResponseDTO authResponse = adminAuthService.refreshToken(refreshRequest.refreshToken());
            auditService.logAction("REFRESH_TOKEN", "ADMIN_SESSION", null, "Admin", "Token refresh successful", null, null, "SUCCESS", request);
            return ResponseEntity.ok(ApiResponse.success(authResponse, "Token rafraîchi avec succès"));
        } catch (InvalidCredentialsException e) {
            auditService.logError("REFRESH_TOKEN", "ADMIN_SESSION", null, e.getMessage(), request);
            throw e;
        }
    }

    @PostMapping("/logout")
    @Operation(summary = "Déconnexion admin avec révocation du refresh token", description = "Révoque le refresh token pour déconnecter l'administrateur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Déconnexion réussie"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Refresh token invalide")
    })
    public ResponseEntity<ApiResponse<Void>> logout(
            @RequestBody com.reco.productrecommendation.modules.auth.dto.RefreshTokenDTO refreshRequest,
            HttpServletRequest request) {
        adminAuthService.logout(refreshRequest.refreshToken());
        auditService.logAction("LOGOUT", "ADMIN_SESSION", null, "Admin", "Admin logout", null, null, "SUCCESS", request);
        return ResponseEntity.ok(ApiResponse.success(null, "Déconnexion réussie"));
    }

    @PostMapping("/logout-all")
    @Operation(summary = "Déconnexion de tous les appareils", description = "Révoque tous les refresh tokens de l'administrateur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Déconnexion de tous les appareils réussie"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    public ResponseEntity<ApiResponse<Void>> logoutAll(@AuthenticationPrincipal Admin admin, HttpServletRequest request) {
        adminAuthService.revokeAllAdminTokens(admin.getId());
        auditService.logAction("LOGOUT_ALL", "ADMIN_SESSION", admin.getId(), "Admin", "Admin logout from all devices", null, null, "SUCCESS", request);
        return ResponseEntity.ok(ApiResponse.success(null, "Déconnexion de tous les appareils réussie"));
    }

    @GetMapping("/me")
    @Operation(summary = "Récupérer le profil de l'admin connecté", description = "Retourne les informations de l'administrateur actuellement authentifié")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Profil admin récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    public ResponseEntity<ApiResponse<AdminProfileDTO>> getMe(@AuthenticationPrincipal Admin admin) {
        AdminProfileDTO profile = new AdminProfileDTO(
            admin.getId(),
            admin.getEmail(),
            admin.getFirstName(),
            admin.getLastName(),
            admin.getPhone(),
            admin.getLocation(),
            admin.getBio(),
            admin.getAvatarUrl()
        );
        return ResponseEntity.ok(ApiResponse.success(profile, "Profil admin"));
    }

    @PutMapping("/me")
    @Operation(summary = "Mettre à jour le profil de l'admin connecté", description = "Met à jour les informations personnelles de l'administrateur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Profil mis à jour avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    public ResponseEntity<ApiResponse<AdminProfileDTO>> updateProfile(
            @AuthenticationPrincipal Admin admin,
            @Valid @RequestBody AdminProfileUpdateDTO updateDTO,
            HttpServletRequest request) {
        AdminProfileDTO updatedProfile = adminAuthService.updateProfile(admin, updateDTO);
        auditService.logAction("UPDATE_PROFILE", "ADMIN", admin.getId(), "Admin", "Profile updated", null, null, "SUCCESS", request);
        return ResponseEntity.ok(ApiResponse.success(updatedProfile, "Profil mis à jour avec succès"));
    }

    @PostMapping("/change-password")
    @Operation(summary = "Changer le mot de passe de l'admin", description = "Permet à l'administrateur de changer son mot de passe")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Mot de passe changé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Mot de passe actuel incorrect ou nouveaux mots de passe ne correspondent pas"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @AuthenticationPrincipal Admin admin,
            @Valid @RequestBody ChangePasswordDTO changePasswordDTO,
            HttpServletRequest request) {
        adminAuthService.changePassword(admin, changePasswordDTO);
        auditService.logAction("CHANGE_PASSWORD", "ADMIN", admin.getId(), "Admin", "Password changed", null, null, "SUCCESS", request);
        return ResponseEntity.ok(ApiResponse.success(null, "Mot de passe changé avec succès"));
    }
}