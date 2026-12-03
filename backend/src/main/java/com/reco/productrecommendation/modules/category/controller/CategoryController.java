package com.reco.productrecommendation.modules.category.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.category.application.CreateCategoryUseCase;
import com.reco.productrecommendation.modules.category.application.DeleteCategoryUseCase;
import com.reco.productrecommendation.modules.category.application.ToggleCategoryStatusUseCase;
import com.reco.productrecommendation.modules.category.application.UpdateCategoryUseCase;
import com.reco.productrecommendation.modules.category.dto.CategoryRequest;
import com.reco.productrecommendation.modules.category.dto.CategoryResponse;
import com.reco.productrecommendation.modules.category.dto.CategoryTreeResponse;
import com.reco.productrecommendation.modules.category.service.CategoryService;
import com.reco.productrecommendation.modules.product.dto.ProductResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@Tag(name = "Categories", description = "Gestion des catégories de produits, hiérarchie et recommandations")
@org.springframework.validation.annotation.Validated
public class CategoryController {

    private final CategoryService categoryService;
    private final CreateCategoryUseCase createCategoryUseCase;
    private final UpdateCategoryUseCase updateCategoryUseCase;
    private final DeleteCategoryUseCase deleteCategoryUseCase;
    private final ToggleCategoryStatusUseCase toggleCategoryStatusUseCase;

    public CategoryController(CategoryService categoryService,
                             CreateCategoryUseCase createCategoryUseCase,
                             UpdateCategoryUseCase updateCategoryUseCase,
                             DeleteCategoryUseCase deleteCategoryUseCase,
                             ToggleCategoryStatusUseCase toggleCategoryStatusUseCase) {
        this.categoryService = categoryService;
        this.createCategoryUseCase = createCategoryUseCase;
        this.updateCategoryUseCase = updateCategoryUseCase;
        this.deleteCategoryUseCase = deleteCategoryUseCase;
        this.toggleCategoryStatusUseCase = toggleCategoryStatusUseCase;
    }

    @GetMapping
    @Operation(summary = "Récupérer toutes les catégories", description = "Liste toutes les catégories avec pagination")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Catégories récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de pagination invalides")
    })
    public ResponseEntity<ApiResponse<Page<CategoryResponse>>> getAllCategories(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "name") String sortBy,
            @Parameter(description = "Direction du tri (asc/desc)") @RequestParam(defaultValue = "asc") String sortDir) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(categoryService.getAllCategories(pageable), "Catégories récupérées avec succès"));
    }

    @GetMapping("/search")
    @Operation(summary = "Rechercher des catégories par nom ou slug", description = "Recherche des catégories en fonction du nom ou du slug")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Catégories récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de recherche invalides")
    })
    public ResponseEntity<ApiResponse<Page<CategoryResponse>>> searchCategories(
            @Parameter(description = "Texte recherché") @RequestParam(required = false) @Size(max = 100) @Pattern(regexp = "^[\\p{L}\\p{N}\\s'\\-_.]{0,100}$") String query,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "name") String sortBy,
            @Parameter(description = "Direction du tri (asc/desc)") @RequestParam(defaultValue = "asc") String sortDir) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(categoryService.searchCategories(query, pageable), "Recherche de catégories effectuée"));
    }

    @GetMapping("/active")
    @Operation(summary = "Récupérer les catégories actives", description = "Liste uniquement les catégories actives")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Catégories actives récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de pagination invalides")
    })
    public ResponseEntity<ApiResponse<Page<CategoryResponse>>> getActiveCategories(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "name") String sortBy,
            @Parameter(description = "Direction du tri (asc/desc)") @RequestParam(defaultValue = "asc") String sortDir) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(categoryService.getActiveCategories(pageable), "Catégories actives récupérées"));
    }

    @GetMapping("/tree")
    @Operation(summary = "Récupérer l'arborescence des catégories", description = "Retourne la structure hiérarchique des catégories")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Arborescence des catégories récupérée avec succès")
    })
    public ResponseEntity<ApiResponse<List<CategoryTreeResponse>>> getCategoryTree() {
        return ResponseEntity.ok(ApiResponse.success(categoryService.getCategoryTree(), "Arborescence des catégories récupérée"));
    }

    @GetMapping("/roots")
    @Operation(summary = "Récupérer les catégories racines actives")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getActiveRootCategories() {
        return ResponseEntity.ok(ApiResponse.success(categoryService.getActiveRootCategories(), "Catégories racines récupérées"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer une catégorie par ID", description = "Retourne les détails d'une catégorie spécifique")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Catégorie récupérée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Catégorie non trouvée")
    })
    public ResponseEntity<ApiResponse<CategoryResponse>> getCategoryById(@Parameter(description = "ID de la catégorie", required = true) @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(categoryService.getCategoryById(id), "Catégorie récupérée"));
    }

    @GetMapping("/slug/{slug}")
    @Operation(summary = "Récupérer une catégorie par slug", description = "Retourne les détails d'une catégorie par son slug URL")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Catégorie récupérée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Catégorie non trouvée")
    })
    public ResponseEntity<ApiResponse<CategoryResponse>> getCategoryBySlug(@Parameter(description = "Slug de la catégorie", required = true) @PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.success(categoryService.getCategoryBySlug(slug), "Catégorie récupérée"));
    }

    @GetMapping("/{id}/subcategories")
    @Operation(summary = "Récupérer les sous-catégories d'une catégorie")
    public ResponseEntity<ApiResponse<Page<CategoryResponse>>> getSubcategories(
            @Parameter(description = "ID de la catégorie parent") @PathVariable Long id,
            @Parameter(description = "Numéro de page") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(categoryService.getSubcategories(id, pageable), "Sous-catégories récupérées"));
    }

    @GetMapping("/{id}/products")
    @Operation(summary = "Récupérer les produits d'une catégorie", description = "Liste les produits appartenant à une catégorie")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Produits de catégorie récupérés"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de pagination invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Catégorie non trouvée")
    })
    public ResponseEntity<ApiResponse<Page<ProductResponseDTO>>> getProductsByCategory(
            @Parameter(description = "ID de la catégorie", required = true) @PathVariable Long id,
            @Parameter(description = "Nom du produit") @RequestParam(required = false) String name,
            @Parameter(description = "Marque") @RequestParam(required = false) String brand,
            @Parameter(description = "Prix minimum") @RequestParam(required = false) BigDecimal minPrice,
            @Parameter(description = "Prix maximum") @RequestParam(required = false) BigDecimal maxPrice,
            @Parameter(description = "Disponibilité") @RequestParam(required = false) Boolean available,
            @Parameter(description = "Promotion") @RequestParam(required = false) Boolean promotion,
            @Parameter(description = "Note minimum") @RequestParam(required = false) Float minRating,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(categoryService.getProductsByCategoryId(id, name, brand, minPrice, maxPrice, available, promotion, minRating, pageable), "Produits de catégorie récupérés"));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Créer une nouvelle catégorie (Admin only)", description = "Crée une nouvelle catégorie de produits")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Catégorie créée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<CategoryResponse>> createCategory(
            @Parameter(description = "Détails de la catégorie", required = true) @Valid @RequestBody CategoryRequest request) {
        CategoryResponse createdCategory = createCategoryUseCase.execute(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(createdCategory, "Catégorie créée avec succès"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Mettre à jour une catégorie (Admin only)", description = "Met à jour les détails d'une catégorie existante")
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
        return ResponseEntity.ok(ApiResponse.success(updateCategoryUseCase.execute(id, request), "Catégorie mise à jour"));
    }

    @PatchMapping("/{id}/activate")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Activer une catégorie (Admin only)", description = "Active une catégorie")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Catégorie activée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Catégorie non trouvée")
    })
    public ResponseEntity<ApiResponse<CategoryResponse>> activateCategory(
            @Parameter(description = "ID de la catégorie", required = true) @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(toggleCategoryStatusUseCase.activate(id), "Catégorie activée"));
    }

    @PatchMapping("/{id}/deactivate")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Désactiver une catégorie (Admin only)", description = "Désactive une catégorie")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Catégorie désactivée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Catégorie non trouvée")
    })
    public ResponseEntity<ApiResponse<CategoryResponse>> deactivateCategory(
            @Parameter(description = "ID de la catégorie", required = true) @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(toggleCategoryStatusUseCase.deactivate(id), "Catégorie désactivée"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Supprimer une catégorie (Admin only)", description = "Supprime définitivement une catégorie")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Catégorie supprimée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Catégorie non trouvée")
    })
    public ResponseEntity<ApiResponse<Void>> deleteCategory(@Parameter(description = "ID de la catégorie", required = true) @PathVariable Long id) {
        deleteCategoryUseCase.execute(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Catégorie supprimée avec succès"));
    }
}
