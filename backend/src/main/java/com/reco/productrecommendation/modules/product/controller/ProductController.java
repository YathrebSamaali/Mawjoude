package com.reco.productrecommendation.modules.product.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.product.dto.ProductDetailDTO;
import com.reco.productrecommendation.modules.product.dto.ProductRequestDTO;
import com.reco.productrecommendation.modules.product.dto.ProductResponseDTO;
import com.reco.productrecommendation.modules.product.service.ProductService;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/products")
@Tag(name = "Products", description = "Gestion des produits")
@org.springframework.validation.annotation.Validated
public class ProductController {

    @Autowired
    private ProductService productService;

    @GetMapping
    @Operation(summary = "Récupérer tous les produits", description = "Liste tous les produits avec pagination et tri")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Produits récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de pagination invalides")
    })
    public ResponseEntity<ApiResponse<Page<ProductResponseDTO>>> getAllProducts(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") @Min(0) int page,
            @Parameter(description = "Taille de la page (1-100)") @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size,
            @Parameter(description = "Champ de tri (ex: id, name, price)") @RequestParam(defaultValue = "id") @Pattern(regexp = "^[a-zA-Z0-9_.-]{1,30}(,[a-zA-Z]+)?$") String sort,
            @Parameter(description = "Direction du tri (ASC/DESC)") @RequestParam(defaultValue = "ASC") Sort.Direction direction) {
        String sortField = sort;
        Sort.Direction sortDirection = direction;

        if (sort != null && sort.contains(",")) {
            String[] parts = sort.split(",", 2);
            sortField = parts[0].trim();
            if (parts.length > 1 && !parts[1].trim().isEmpty()) {
                try {
                    sortDirection = Sort.Direction.fromString(parts[1].trim());
                } catch (IllegalArgumentException ex) {
                    sortDirection = Sort.Direction.ASC;
                }
            }
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sortField));
        Page<ProductResponseDTO> products = productService.getAllProducts(pageable);
        return ResponseEntity.ok(ApiResponse.success(products, "Produits récupérés"));
    }

    @GetMapping("/available")
    @Operation(summary = "Récupérer les produits disponibles", description = "Liste uniquement les produits disponibles en stock")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Produits disponibles récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de pagination invalides")
    })
    public ResponseEntity<ApiResponse<Page<ProductResponseDTO>>> getAvailableProducts(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ProductResponseDTO> products = productService.getAvailableProducts(pageable);
        return ResponseEntity.ok(ApiResponse.success(products, "Produits disponibles récupérés"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer un produit par ID", description = "Retourne les détails complets d'un produit spécifique")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Produit récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Produit non trouvé")
    })
    public ResponseEntity<ApiResponse<ProductDetailDTO>> getProductById(
            @Parameter(description = "ID du produit", required = true) @PathVariable Long id) {
        ProductDetailDTO product = productService.getProductById(id);
        return ResponseEntity.ok(ApiResponse.success(product, "Produit récupéré"));
    }

    @GetMapping("/search/name")
    @Operation(summary = "Rechercher des produits par nom", description = "Recherche des produits dont le nom contient la chaîne spécifiée")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Résultats de recherche par nom récupérés"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de recherche invalides")
    })
    public ResponseEntity<ApiResponse<Page<ProductResponseDTO>>> searchByName(
            @Parameter(description = "Nom du produit à rechercher", required = true) @RequestParam @NotBlank @Size(min = 1, max = 100) String name,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") @Min(0) int page,
            @Parameter(description = "Taille de la page (1-100)") @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ProductResponseDTO> products = productService.searchByName(name, pageable);
        return ResponseEntity.ok(ApiResponse.success(products, "Résultats de recherche par nom"));
    }

    @GetMapping("/autocomplete")
    @Operation(summary = "Suggestions de recherche de produits", description = "Retourne des suggestions de noms de produits pour l'autocomplétion")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Suggestions de produits récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de recherche invalides")
    })
    public ResponseEntity<ApiResponse<List<String>>> autocompleteProductNames(
            @Parameter(description = "Partie du nom du produit à rechercher", required = true) @RequestParam @NotBlank @Size(min = 1, max = 100) String query,
            @Parameter(description = "Limite des résultats (1-20)") @RequestParam(defaultValue = "10") @Min(1) @Max(20) int limit) {
        List<String> suggestions = productService.autocompleteProductNames(query, limit);
        return ResponseEntity.ok(ApiResponse.success(suggestions, "Suggestions de produits récupérées"));
    }

    @GetMapping("/search/brand")
    @Operation(summary = "Rechercher des produits par marque", description = "Recherche tous les produits d'une marque spécifique")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Résultats de recherche par marque récupérés"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de recherche invalides")
    })
    public ResponseEntity<ApiResponse<Page<ProductResponseDTO>>> searchByBrand(
            @Parameter(description = "Marque du produit", required = true) @RequestParam @NotBlank @Size(min = 1, max = 100) String brand,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") @Min(0) int page,
            @Parameter(description = "Taille de la page (1-100)") @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ProductResponseDTO> products = productService.searchByBrand(brand, pageable);
        return ResponseEntity.ok(ApiResponse.success(products, "Résultats de recherche par marque"));
    }

    @GetMapping("/search/category")
    @Operation(summary = "Rechercher des produits par catégorie", description = "Recherche tous les produits d'une catégorie spécifique")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Résultats de recherche par catégorie récupérés"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de recherche invalides")
    })
    public ResponseEntity<ApiResponse<Page<ProductResponseDTO>>> searchByCategory(
            @Parameter(description = "Catégorie du produit", required = true) @RequestParam @NotBlank @Size(min = 1, max = 100) String category,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") @Min(0) int page,
            @Parameter(description = "Taille de la page (1-100)") @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ProductResponseDTO> products = productService.searchByCategory(category, pageable);
        return ResponseEntity.ok(ApiResponse.success(products, "Résultats de recherche par catégorie"));
    }

    @GetMapping("/search/price")
    @Operation(summary = "Rechercher des produits par plage de prix", description = "Recherche les produits dans une fourchette de prix spécifique")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Résultats de recherche par prix récupérés"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de prix invalides")
    })
    public ResponseEntity<ApiResponse<Page<ProductResponseDTO>>> searchByPriceRange(
            @Parameter(description = "Prix minimum", required = true) @RequestParam @DecimalMin("0.00") @DecimalMax("10000000.00") BigDecimal minPrice,
            @Parameter(description = "Prix maximum", required = true) @RequestParam @DecimalMin("0.00") @DecimalMax("10000000.00") BigDecimal maxPrice,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") @Min(0) int page,
            @Parameter(description = "Taille de la page (1-100)") @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ProductResponseDTO> products = productService.searchByPriceRange(minPrice, maxPrice, pageable);
        return ResponseEntity.ok(ApiResponse.success(products, "Résultats de recherche par prix"));
    }

    @GetMapping("/search/advanced")
    @Operation(summary = "Recherche avancée avec filtres multiples", description = "Recherche avancée avec combinaison de plusieurs filtres")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Résultats de recherche avancée récupérés"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de recherche invalides")
    })
    public ResponseEntity<ApiResponse<Page<ProductResponseDTO>>> advancedSearch(
            @Parameter(description = "Nom du produit") @RequestParam(required = false) @Size(max = 100) String name,
            @Parameter(description = "Marque du produit") @RequestParam(required = false) @Size(max = 100) String brand,
            @Parameter(description = "Catégorie du produit") @RequestParam(required = false) @Size(max = 100) String category,
            @Parameter(description = "Prix minimum") @RequestParam(required = false) @DecimalMin("0.00") @DecimalMax("10000000.00") BigDecimal minPrice,
            @Parameter(description = "Prix maximum") @RequestParam(required = false) @DecimalMin("0.00") @DecimalMax("10000000.00") BigDecimal maxPrice,
            @Parameter(description = "Produit disponible") @RequestParam(required = false) Boolean available,
            @Parameter(description = "Promotion") @RequestParam(required = false) Boolean promotion,
            @Parameter(description = "Note minimale (0-5)") @RequestParam(required = false) Float minRating,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "popularityScore") @Pattern(regexp = "^[a-zA-Z0-9_.-]{1,30}$") String sort,
            @Parameter(description = "Direction du tri (ASC/DESC)") @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") @Min(0) int page,
            @Parameter(description = "Taille de la page (1-100)") @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sort));
        Page<ProductResponseDTO> products = productService.searchWithFilters(name, brand, category, minPrice, maxPrice, available, promotion, minRating, pageable);
        return ResponseEntity.ok(ApiResponse.success(products, "Résultats de recherche avancée"));
    }

    @GetMapping("/category/{categoryId}")
    @Operation(summary = "Récupérer les produits par catégorie ID", description = "Liste les produits d'une catégorie avec filtres optionnels")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Produits de catégorie récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de recherche invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Catégorie non trouvée")
    })
    public ResponseEntity<ApiResponse<Page<ProductResponseDTO>>> getProductsByCategoryId(
            @Parameter(description = "ID de la catégorie", required = true) @PathVariable Long categoryId,
            @Parameter(description = "Nom du produit") @RequestParam(required = false) @Size(max = 100) String name,
            @Parameter(description = "Marque du produit") @RequestParam(required = false) @Size(max = 100) String brand,
            @Parameter(description = "Prix minimum") @RequestParam(required = false) @DecimalMin("0.00") @DecimalMax("10000000.00") BigDecimal minPrice,
            @Parameter(description = "Prix maximum") @RequestParam(required = false) @DecimalMin("0.00") @DecimalMax("10000000.00") BigDecimal maxPrice,
            @Parameter(description = "Produit disponible") @RequestParam(required = false) Boolean available,
            @Parameter(description = "Promotion") @RequestParam(required = false) Boolean promotion,
            @Parameter(description = "Note minimale (0-5)") @RequestParam(required = false) Float minRating,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "popularityScore") @Pattern(regexp = "^[a-zA-Z0-9_.-]{1,30}$") String sort,
            @Parameter(description = "Direction du tri (ASC/DESC)") @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") @Min(0) int page,
            @Parameter(description = "Taille de la page (1-100)") @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sort));
        Page<ProductResponseDTO> products = productService.getProductsByCategoryId(categoryId, name, brand, minPrice, maxPrice, available, promotion, minRating, pageable);
        return ResponseEntity.ok(ApiResponse.success(products, "Produits de catégorie récupérés"));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_VENDOR') or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Créer un nouveau produit (Vendor/Admin only)", description = "Crée un nouveau produit. Le vendeur ne peut créer que pour son propre compte")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Produit créé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux vendeurs et administrateurs")
    })
    public ResponseEntity<ApiResponse<ProductResponseDTO>> createProduct(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "Détails du produit", required = true) @Valid @RequestBody ProductRequestDTO productRequestDTO) {
        ProductResponseDTO product = productService.createProduct(productRequestDTO);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(product, "Produit créé avec succès"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_VENDOR') or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Mettre à jour un produit (Vendor/Admin only)", description = "Met à jour un produit existant. Le vendeur ne peut modifier que ses propres produits")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Produit mis à jour avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux vendeurs et administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Produit non trouvé")
    })
    public ResponseEntity<ApiResponse<ProductResponseDTO>> updateProduct(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "ID du produit", required = true) @PathVariable Long id,
            @Parameter(description = "Détails du produit à mettre à jour", required = true) @Valid @RequestBody ProductRequestDTO productRequestDTO) {
        ProductResponseDTO product = productService.updateProduct(id, productRequestDTO);
        return ResponseEntity.ok(ApiResponse.success(product, "Produit mis à jour"));
    }

    @PatchMapping("/{id}/stock/decrease")
    @PreAuthorize("hasAuthority('ROLE_VENDOR') or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Diminuer le stock d'un produit (Vendor/Admin only)", description = "Diminue la quantité en stock d'un produit")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Stock diminué avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Quantité invalide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé ou produit ne vous appartient pas"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Produit non trouvé")
    })
    public ResponseEntity<ApiResponse<String>> decreaseStock(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "ID du produit", required = true) @PathVariable Long id,
            @Parameter(description = "Quantité à diminuer", required = true) @RequestParam int quantity) {
        if (currentVendor != null && currentVendor.getId() != null) {
            ProductDetailDTO existingProduct = productService.getProductById(id);
            if (existingProduct != null && !existingProduct.vendorId().equals(currentVendor.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce produit ne vous appartient pas");
            }
        }
        productService.decreaseStock(id, quantity);
        return ResponseEntity.ok(ApiResponse.success(null, "Stock diminué"));
    }

    @PatchMapping("/{id}/stock/increase")
    @PreAuthorize("hasAuthority('ROLE_VENDOR') or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Augmenter le stock d'un produit (Vendor/Admin only)", description = "Augmente la quantité en stock d'un produit")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Stock augmenté avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Quantité invalide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé ou produit ne vous appartient pas"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Produit non trouvé")
    })
    public ResponseEntity<ApiResponse<String>> increaseStock(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "ID du produit", required = true) @PathVariable Long id,
            @Parameter(description = "Quantité à augmenter", required = true) @RequestParam int quantity) {
        if (currentVendor != null && currentVendor.getId() != null) {
            ProductDetailDTO existingProduct = productService.getProductById(id);
            if (existingProduct != null && !existingProduct.vendorId().equals(currentVendor.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce produit ne vous appartient pas");
            }
        }
        productService.increaseStock(id, quantity);
        return ResponseEntity.ok(ApiResponse.success(null, "Stock augmenté"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_VENDOR') or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Supprimer un produit (Vendor/Admin only)", description = "Supprime définitivement un produit. Le vendeur ne peut supprimer que ses propres produits")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Produit supprimé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé ou produit ne vous appartient pas"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Produit non trouvé")
    })
    public ResponseEntity<ApiResponse<String>> deleteProduct(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "ID du produit", required = true) @PathVariable Long id) {
        if (currentVendor != null && currentVendor.getId() != null) {
            ProductDetailDTO existingProduct = productService.getProductById(id);
            if (existingProduct != null && !existingProduct.vendorId().equals(currentVendor.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce produit ne vous appartient pas");
            }
        }
        productService.deleteProduct(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Produit supprimé"));
    }
}