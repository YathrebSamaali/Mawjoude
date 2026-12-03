package com.reco.productrecommendation.modules.admin.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.category.dto.CategoryRequest;
import com.reco.productrecommendation.modules.category.dto.CategoryResponse;
import com.reco.productrecommendation.modules.admin.service.AdminService;
import com.reco.productrecommendation.modules.product.service.FileStorageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/admin/categories")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
@Tag(name = "Category Admin Management", description = "Gestion des catégories par l'administrateur")
public class CategoryAdminController {

    private final AdminService adminService;
    private final FileStorageService fileStorageService;

    public CategoryAdminController(AdminService adminService, FileStorageService fileStorageService) {
        this.adminService = adminService;
        this.fileStorageService = fileStorageService;
    }

    @GetMapping
    @Operation(summary = "Récupérer toutes les catégories", description = "Liste toutes les catégories avec pagination")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Catégories récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de pagination invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Page<CategoryResponse>>> getAllCategories(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<CategoryResponse> categories = adminService.getAllCategories(pageable);
        return ResponseEntity.ok(ApiResponse.success(categories, "Catégories récupérées"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer une catégorie par ID", description = "Retourne les détails d'une catégorie spécifique")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Catégorie récupérée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Catégorie non trouvée")
    })
    public ResponseEntity<ApiResponse<CategoryResponse>> getCategoryById(
            @Parameter(description = "ID de la catégorie", required = true) @PathVariable Long id) {
        CategoryResponse category = adminService.getCategoryById(id);
        return ResponseEntity.ok(ApiResponse.success(category, "Catégorie récupérée"));
    }

    @PostMapping
    @Operation(summary = "Créer une nouvelle catégorie", description = "Crée une nouvelle catégorie de produits")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Catégorie créée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<CategoryResponse>> createCategory(
            @Parameter(description = "Détails de la catégorie", required = true) @Valid @RequestBody CategoryRequest request) {
        CategoryResponse createdCategory = adminService.createCategory(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(createdCategory, "Catégorie créée"));
    }

    @PostMapping(value = "", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Créer une nouvelle catégorie avec image de couverture", description = "Crée une nouvelle catégorie de produits avec image de couverture")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Catégorie créée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<CategoryResponse>> createCategoryWithImage(
            @Parameter(description = "Détails de la catégorie", required = true) @RequestPart("category") @Valid CategoryRequest request,
            @Parameter(description = "Image de couverture", required = false) @RequestPart(value = "file", required = false) MultipartFile file) throws IOException {
        CategoryRequest requestWithImage = persistCategoryImage(request, file);
        CategoryResponse createdCategory = adminService.createCategory(requestWithImage);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(createdCategory, "Catégorie créée"));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Mettre à jour une catégorie", description = "Met à jour les détails d'une catégorie existante")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Catégorie mise à jour avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Catégorie non trouvée")
    })
    public ResponseEntity<ApiResponse<CategoryResponse>> updateCategory(
            @Parameter(description = "ID de la catégorie", required = true) @PathVariable Long id,
            @Parameter(description = "Détails de la catégorie mis à jour", required = true) @Valid @RequestBody CategoryRequest request) {
        CategoryResponse updatedCategory = adminService.updateCategory(id, request);
        return ResponseEntity.ok(ApiResponse.success(updatedCategory, "Catégorie mise à jour"));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Mettre à jour une catégorie avec image de couverture", description = "Met à jour les détails d'une catégorie existante avec image de couverture")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Catégorie mise à jour avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Catégorie non trouvée")
    })
    public ResponseEntity<ApiResponse<CategoryResponse>> updateCategoryWithImage(
            @Parameter(description = "ID de la catégorie", required = true) @PathVariable Long id,
            @Parameter(description = "Détails de la catégorie mis à jour", required = true) @RequestPart("category") @Valid CategoryRequest request,
            @Parameter(description = "Image de couverture", required = false) @RequestPart(value = "file", required = false) MultipartFile file) throws IOException {
        CategoryRequest requestWithImage = persistCategoryImage(request, file);
        CategoryResponse updatedCategory = adminService.updateCategory(id, requestWithImage);
        return ResponseEntity.ok(ApiResponse.success(updatedCategory, "Catégorie mise à jour"));
    }

    private CategoryRequest persistCategoryImage(CategoryRequest request, MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            return request;
        }

        String imageUrl = fileStorageService.storeCategoryImage(file, request.slug());
        return new CategoryRequest(
                request.name(),
                request.slug(),
                request.description(),
                imageUrl,
                request.parentId(),
                request.active(),
                request.displayOrder(),
                request.tags()
        );
    }

    @PatchMapping("/{id}/activate")
    @Operation(summary = "Activer une catégorie", description = "Active une catégorie désactivée")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Catégorie activée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Catégorie non trouvée")
    })
    public ResponseEntity<ApiResponse<CategoryResponse>> activateCategory(
            @Parameter(description = "ID de la catégorie", required = true) @PathVariable Long id) {
        CategoryResponse activatedCategory = adminService.activateCategory(id);
        return ResponseEntity.ok(ApiResponse.success(activatedCategory, "Catégorie activée"));
    }

    @PatchMapping("/{id}/deactivate")
    @Operation(summary = "Désactiver une catégorie", description = "Désactive une catégorie active")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Catégorie désactivée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Catégorie non trouvée")
    })
    public ResponseEntity<ApiResponse<CategoryResponse>> deactivateCategory(
            @Parameter(description = "ID de la catégorie", required = true) @PathVariable Long id) {
        CategoryResponse deactivatedCategory = adminService.deactivateCategory(id);
        return ResponseEntity.ok(ApiResponse.success(deactivatedCategory, "Catégorie désactivée"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer une catégorie", description = "Supprime définitivement une catégorie")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Catégorie supprimée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Catégorie non trouvée")
    })
    public ResponseEntity<ApiResponse<Void>> deleteCategory(
            @Parameter(description = "ID de la catégorie", required = true) @PathVariable Long id) {
        adminService.deleteCategory(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Catégorie supprimée"));
    }
}
