package com.reco.productrecommendation.modules.user.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.user.dto.PasswordChangeDTO;
import com.reco.productrecommendation.modules.user.dto.ProfileUpdateDTO;
import com.reco.productrecommendation.modules.user.dto.UserPreferencesDTO;
import com.reco.productrecommendation.modules.user.dto.UserProfileDTO;
import com.reco.productrecommendation.modules.user.dto.UserResponseDTO;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@Tag(name = "Users", description = "Gestion des utilisateurs")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // ========== PROFIL COURANT ==========

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Récupérer son propre profil")
    public ResponseEntity<ApiResponse<UserProfileDTO>> getCurrentUser(@AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.UNAUTHORIZED,
                "Authentification requise"
            );
        }
        UserProfileDTO profile = userService.getUserProfileById(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(profile, "Profil récupéré"));
    }

    @PutMapping("/me")
    @Operation(summary = "Modifier son propre profil")
    public ResponseEntity<ApiResponse<UserProfileDTO>> updateCurrentUser(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody ProfileUpdateDTO updateDTO) {
        UserProfileDTO updated = userService.updateUserProfile(currentUser.getId(), updateDTO);
        return ResponseEntity.ok(ApiResponse.success(updated, "Profil mis à jour"));
    }

    @PatchMapping("/me/password")
    @Operation(summary = "Changer son mot de passe")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody PasswordChangeDTO passwordDTO) {
        userService.changePassword(currentUser.getId(), passwordDTO);
        return ResponseEntity.ok(ApiResponse.success(null, "Mot de passe mis à jour"));
    }

    @PostMapping("/me/profile-image")
    @Operation(summary = "Uploader une image de profil")
    public ResponseEntity<ApiResponse<UserProfileDTO>> uploadProfileImage(
            @AuthenticationPrincipal User currentUser,
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        
        // Validate file
        if (file.isEmpty()) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Le fichier est vide", HttpStatus.BAD_REQUEST.value()));
        }
        
        // Validate file type
        String contentType = file.getContentType();
        if (contentType == null || (!contentType.startsWith("image/"))) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Le fichier doit être une image", HttpStatus.BAD_REQUEST.value()));
        }
        
        // Validate file size (max 5MB)
        if (file.getSize() > 5 * 1024 * 1024) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("La taille du fichier ne doit pas dépasser 5MB", HttpStatus.BAD_REQUEST.value()));
        }
        
        try {
            // In a real implementation, you would upload to a cloud storage service
            // For now, we'll use a placeholder URL or base64 encoding
            String imageUrl = "https://ui-avatars.com/api/?name=" + 
                java.net.URLEncoder.encode(currentUser.getName(), "UTF-8") + 
                "&background=4A90D9&color=fff&size=128";
            
            UserProfileDTO updated = userService.updateProfileImage(currentUser.getId(), imageUrl);
            return ResponseEntity.ok(ApiResponse.success(updated, "Image de profil mise à jour"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(ApiResponse.error("Erreur lors de l'upload de l'image", HttpStatus.INTERNAL_SERVER_ERROR.value()));
        }
    }

    @GetMapping("/me/preferences")
    @Operation(summary = "Consulter ses préférences")
    public ResponseEntity<ApiResponse<UserPreferencesDTO>> getMyPreferences(@AuthenticationPrincipal User currentUser) {
        UserPreferencesDTO preferences = userService.getUserPreferences(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(preferences, "Préférences récupérées"));
    }

    @PutMapping("/me/preferences")
    @Operation(summary = "Remplacer ses préférences")
    public ResponseEntity<ApiResponse<UserPreferencesDTO>> replaceMyPreferences(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody UserPreferencesDTO preferencesDTO) {
        UserPreferencesDTO updated = userService.replaceUserPreferences(currentUser.getId(), preferencesDTO);
        return ResponseEntity.ok(ApiResponse.success(updated, "Préférences mises à jour"));
    }

    @PatchMapping("/me/preferences")
    @Operation(summary = "Mettre à jour partiellement ses préférences")
    public ResponseEntity<ApiResponse<UserPreferencesDTO>> updateMyPreferences(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody UserPreferencesDTO preferencesDTO) {
        UserPreferencesDTO updated = userService.updateUserPreferences(currentUser.getId(), preferencesDTO);
        return ResponseEntity.ok(ApiResponse.success(updated, "Préférences mises à jour"));
    }

    // ========== ACCÈS PAR ID ==========

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer un utilisateur par ID")
    @PreAuthorize("#id == principal.id or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<UserProfileDTO>> getUserById(@PathVariable Long id) {
        UserProfileDTO user = userService.getUserProfileById(id);
        return ResponseEntity.ok(ApiResponse.success(user, "Utilisateur récupéré"));
    }
}