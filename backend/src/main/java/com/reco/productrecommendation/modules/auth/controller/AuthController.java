package com.reco.productrecommendation.modules.auth.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.auth.dto.AuthResponseDTO;
import com.reco.productrecommendation.modules.auth.dto.EmailVerificationRequestDTO;
import com.reco.productrecommendation.modules.auth.dto.ForgotPasswordRequestDTO;
import com.reco.productrecommendation.modules.auth.dto.LoginRequestDTO;
import com.reco.productrecommendation.modules.auth.dto.RefreshTokenDTO;
import com.reco.productrecommendation.modules.auth.dto.RegisterRequestDTO;
import com.reco.productrecommendation.modules.auth.dto.ResetPasswordRequestDTO;
import com.reco.productrecommendation.modules.auth.service.AuthService;
import com.reco.productrecommendation.modules.user.dto.UserResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentification", description = "Gestion de l'authentification et des comptes utilisateurs")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @Operation(summary = "Créer un nouveau compte utilisateur", description = "Inscription d'un nouvel utilisateur avec email, mot de passe et informations personnelles")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Compte créé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides ou format incorrect"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "Email déjà utilisé")
    })
    public ResponseEntity<ApiResponse<UserResponseDTO>> register(
            @Parameter(description = "Informations d'inscription", required = true) @Valid @RequestBody RegisterRequestDTO registerRequest) {
        UserResponseDTO createdUser = authService.register(registerRequest);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.created(createdUser, "Utilisateur créé avec succès"));
    }

    @PostMapping("/login")
    @Operation(summary = "Connexion utilisateur", description = "Authentification d'un utilisateur avec email et mot de passe, retourne les tokens JWT dans le corps de la réponse")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Connexion réussie, tokens JWT retournés dans la réponse"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Email ou mot de passe incorrect"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Compte désactivé ou banni")
    })
    public ResponseEntity<ApiResponse<AuthResponseDTO>> login(
            @Parameter(description = "Identifiants de connexion", required = true) @Valid @RequestBody LoginRequestDTO loginRequest) {
        AuthResponseDTO authResponse = authService.login(loginRequest);
        return ResponseEntity.ok(ApiResponse.success(authResponse, "Connexion réussie"));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Renouvellement du token d'accès", description = "Permet de renouveler le token d'accès JWT en utilisant le refresh token")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Token renouvelé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Refresh token invalide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Refresh token expiré ou révoqué")
    })
    public ResponseEntity<ApiResponse<AuthResponseDTO>> refresh(
            @RequestBody RefreshTokenDTO refreshRequest) {
        if (refreshRequest.refreshToken() == null || refreshRequest.refreshToken().isBlank()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("Refresh token manquant", HttpStatus.UNAUTHORIZED.value()));
        }
        
        AuthResponseDTO authResponse = authService.refresh(refreshRequest);
        return ResponseEntity.ok(ApiResponse.success(authResponse, "Token renouvelé avec succès"));
    }

    @PostMapping("/logout")
    @Operation(summary = "Déconnexion - Révocation du refresh token", description = "Révoque le refresh token pour déconnecter l'utilisateur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Déconnexion réussie"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Refresh token invalide")
    })
    public ResponseEntity<ApiResponse<Void>> logout(
            @RequestBody RefreshTokenDTO refreshRequest,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String accessToken = null;
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            accessToken = authHeader.substring(7);
        }
        if (refreshRequest.refreshToken() != null && !refreshRequest.refreshToken().isBlank()) {
            authService.logout(refreshRequest, accessToken);
        }
        return ResponseEntity.ok(ApiResponse.success(null, "Déconnexion réussie"));
    }

    @PostMapping("/verify-email")
    @Operation(summary = "Vérification de l'email", description = "Vérifie l'adresse email de l'utilisateur avec le token reçu par email")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Email vérifié avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Token invalide ou expiré"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Utilisateur non trouvé")
    })
    public ResponseEntity<ApiResponse<Void>> verifyEmail(
            @Parameter(description = "Token de vérification email", required = true) @Valid @RequestBody EmailVerificationRequestDTO verificationRequest) {
        authService.verifyEmail(verificationRequest);
        return ResponseEntity.ok(ApiResponse.success(null, "Email vérifié avec succès"));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Demande de réinitialisation de mot de passe", description = "Envoie un code de vérification par email pour réinitialiser le mot de passe")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Code de réinitialisation envoyé par email"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Email invalide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Compte désactivé")
    })
    public ResponseEntity<ApiResponse<Void>> forgotPassword(
            @Parameter(description = "Email de l'utilisateur", required = true) @Valid @RequestBody ForgotPasswordRequestDTO request) {
        authService.forgotPassword(request);
        return ResponseEntity.ok(ApiResponse.success(null, "Si l'email existe, un code de réinitialisation a été envoyé"));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Réinitialisation du mot de passe", description = "Réinitialise le mot de passe avec le code de vérification reçu par email")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Mot de passe réinitialisé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Code invalide ou expiré"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Utilisateur non trouvé")
    })
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @Parameter(description = "Informations de réinitialisation", required = true) @Valid @RequestBody ResetPasswordRequestDTO request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(ApiResponse.success(null, "Mot de passe réinitialisé avec succès"));
    }
}