package com.reco.productrecommendation.modules.admin.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.admin.audit.service.AdminAuditService;
import com.reco.productrecommendation.modules.user.dto.UserResponseDTO;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.mapper.UserMapper;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import com.reco.productrecommendation.modules.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/users")
@Tag(name = "Client Admin Management", description = "Gestion des clients par l'administrateur")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class ClientAdminController {

    private final UserService userService;
    private final UserMapper userMapper;
    private final UserRepositoryPort userRepository;
    private final AdminAuditService auditService;

    public ClientAdminController(UserService userService, UserMapper userMapper, UserRepositoryPort userRepository, AdminAuditService auditService) {
        this.userService = userService;
        this.userMapper = userMapper;
        this.userRepository = userRepository;
        this.auditService = auditService;
    }

    @GetMapping
    @Operation(summary = "Récupérer tous les utilisateurs", description = "Liste tous les utilisateurs avec pagination et filtres")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Utilisateurs récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de pagination invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Page<UserResponseDTO>>> getAllUsers(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Direction du tri (desc/asc)") @RequestParam(defaultValue = "desc") String sortDir,
            @Parameter(description = "Terme de recherche") @RequestParam(required = false) String search) {
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<User> users;
        if (search != null && !search.isBlank()) {
            // Search implementation would go here
            users = userService.getAllUsersEntity(pageable);
        } else {
            users = userService.getAllUsersEntity(pageable);
        }
        
        Page<UserResponseDTO> userDTOs = users.map(userMapper::toResponseDTO);
        
        return ResponseEntity.ok(ApiResponse.success(userDTOs, "Utilisateurs récupérés avec succès"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer un utilisateur par ID", description = "Retourne les détails complets d'un utilisateur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Utilisateur récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Utilisateur non trouvé")
    })
    public ResponseEntity<ApiResponse<UserResponseDTO>> getUserById(@Parameter(description = "ID de l'utilisateur", required = true) @PathVariable Long id) {
        User user = userService.getUserById(id);
        UserResponseDTO userDTO = userMapper.toResponseDTO(user);
        
        return ResponseEntity.ok(ApiResponse.success(userDTO, "Utilisateur récupéré avec succès"));
    }

    @GetMapping("/active")
    @Operation(summary = "Récupérer les utilisateurs actifs", description = "Liste uniquement les utilisateurs actifs")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Utilisateurs actifs récupérés"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Page<UserResponseDTO>>> getActiveUsers(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<User> users = userService.getActiveUsers(pageable);
        Page<UserResponseDTO> userDTOs = users.map(userMapper::toResponseDTO);
        
        return ResponseEntity.ok(ApiResponse.success(userDTOs, "Utilisateurs actifs récupérés"));
    }

    @PostMapping("/{id}/activate")
    @Operation(summary = "Activer un utilisateur", description = "Active un compte utilisateur désactivé")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Utilisateur activé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Utilisateur non trouvé")
    })
    public ResponseEntity<ApiResponse<UserResponseDTO>> activateUser(
            @Parameter(description = "ID de l'utilisateur", required = true) @PathVariable Long id,
            HttpServletRequest request) {
        try {
            User existingUser = userService.getUserById(id);
            UserResponseDTO oldUserDTO = userMapper.toResponseDTO(existingUser);
            
            User user = new User();
            user.setId(id);
            user.setIsActive(true);
            User savedUser = userRepository.save(user);
            UserResponseDTO userDTO = userMapper.toResponseDTO(savedUser);
            
            auditService.logAction(
                "ACTIVATE_USER", 
                "USER", 
                id, 
                "User ID: " + id, 
                "User activated by admin", 
                oldUserDTO, 
                userDTO, 
                "SUCCESS", 
                request
            );
            
            return ResponseEntity.ok(ApiResponse.success(userDTO, "Utilisateur activé avec succès"));
        } catch (Exception e) {
            auditService.logError("ACTIVATE_USER", "USER", id, e.getMessage(), request);
            throw e;
        }
    }

    @PostMapping("/{id}/deactivate")
    @Operation(summary = "Désactiver un utilisateur", description = "Désactive temporairement un compte utilisateur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Utilisateur désactivé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Utilisateur non trouvé")
    })
    public ResponseEntity<ApiResponse<UserResponseDTO>> deactivateUser(
            @Parameter(description = "ID de l'utilisateur", required = true) @PathVariable Long id,
            HttpServletRequest request) {
        try {
            User existingUser = userService.getUserById(id);
            UserResponseDTO oldUserDTO = userMapper.toResponseDTO(existingUser);
            
            User user = new User();
            user.setId(id);
            user.setIsActive(false);
            User savedUser = userRepository.save(user);
            UserResponseDTO userDTO = userMapper.toResponseDTO(savedUser);
            
            auditService.logAction(
                "DEACTIVATE_USER", 
                "USER", 
                id, 
                "User ID: " + id, 
                "User deactivated by admin", 
                oldUserDTO, 
                userDTO, 
                "SUCCESS", 
                request
            );
            
            return ResponseEntity.ok(ApiResponse.success(userDTO, "Utilisateur désactivé avec succès"));
        } catch (Exception e) {
            auditService.logError("DEACTIVATE_USER", "USER", id, e.getMessage(), request);
            throw e;
        }
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer un utilisateur", description = "Supprime définitivement un compte utilisateur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Utilisateur supprimé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Utilisateur non trouvé")
    })
    public ResponseEntity<ApiResponse<Void>> deleteUser(
            @Parameter(description = "ID de l'utilisateur", required = true) @PathVariable Long id,
            HttpServletRequest request) {
        try {
            User existingUser = userService.getUserById(id);
            UserResponseDTO oldUserDTO = userMapper.toResponseDTO(existingUser);
            
            userService.deleteUser(id);
            
            auditService.logAction(
                "DELETE_USER", 
                "USER", 
                id, 
                "User ID: " + id, 
                "User deleted by admin", 
                oldUserDTO, 
                null, 
                "SUCCESS", 
                request
            );
            
            return ResponseEntity.ok(ApiResponse.success(null, "Utilisateur supprimé avec succès"));
        } catch (Exception e) {
            auditService.logError("DELETE_USER", "USER", id, e.getMessage(), request);
            throw e;
        }
    }

    @GetMapping("/stats/summary")
    @Operation(summary = "Statistiques globales des utilisateurs", description = "Retourne les statistiques agrégées des utilisateurs")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Statistiques des utilisateurs récupérées"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<UserStatsSummary>> getUserStats() {
        long totalUsers = userService.getAllUsersEntity(Pageable.unpaged()).getTotalElements();
        long activeUsers = userService.getActiveUsers(Pageable.unpaged()).getTotalElements();
        
        UserStatsSummary stats = new UserStatsSummary(
            totalUsers,
            activeUsers,
            totalUsers - activeUsers
        );
        
        return ResponseEntity.ok(ApiResponse.success(stats, "Statistiques des utilisateurs"));
    }

    record UserStatsSummary(
        long totalUsers,
        long activeUsers,
        long inactiveUsers
    ) {}
}
