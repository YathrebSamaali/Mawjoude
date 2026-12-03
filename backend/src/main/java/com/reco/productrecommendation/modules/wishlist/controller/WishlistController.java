package com.reco.productrecommendation.modules.wishlist.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.wishlist.dto.VendorWishlistStatsDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistProductDTO;
import com.reco.productrecommendation.modules.wishlist.service.WishlistService;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import com.reco.productrecommendation.modules.user.entity.User;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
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

import java.util.List;

/**
 * WishlistController - Gestion de la liste de souhaits
 * Sécurité : Utilise l'utilisateur authentifié, jamais de userId depuis le frontend
 */
@RestController
@RequestMapping("/api/wishlist")
@Tag(name = "Wishlist", description = "Gestion de la liste de souhaits")
@PreAuthorize("isAuthenticated()")
public class WishlistController {

    @Autowired
    private WishlistService wishlistService;

    @GetMapping
    @Operation(summary = "Récupérer la wishlist de l'utilisateur connecté", description = "Retourne la liste de souhaits paginée de l'utilisateur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Wishlist récupérée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    public ResponseEntity<ApiResponse<Page<WishlistDTO>>> getUserWishlist(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        Pageable pageable = PageRequest.of(page, size);
        Page<WishlistDTO> wishlist = wishlistService.getUserWishlist(currentUser.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(wishlist, "Wishlist récupérée"));
    }

    @GetMapping("/full")
    @Operation(summary = "Récupérer la wishlist complète (sans pagination)", description = "Retourne tous les éléments de la wishlist sans pagination")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Wishlist récupérée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    public ResponseEntity<ApiResponse<List<WishlistDTO>>> getUserWishlistFull(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        List<WishlistDTO> wishlist = wishlistService.getUserWishlistFull(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(wishlist, "Wishlist récupérée"));
    }

    @GetMapping("/full/products")
    @Operation(summary = "Récupérer la wishlist complète avec détails des produits (sans pagination)", description = "Retourne tous les éléments de la wishlist avec les détails complets des produits")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Wishlist récupérée avec détails produits"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    public ResponseEntity<ApiResponse<List<WishlistProductDTO>>> getUserWishlistFullWithProducts(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        List<WishlistProductDTO> wishlist = wishlistService.getUserWishlistFullWithProducts(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(wishlist, "Wishlist récupérée avec détails produits"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer un élément de la wishlist", description = "Retourne un élément spécifique de la wishlist par son ID")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Élément récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Cet élément ne vous appartient pas"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Élément non trouvé")
    })
    public ResponseEntity<ApiResponse<WishlistDTO>> getWishlistItem(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID de l'élément", required = true) @PathVariable Long id) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        WishlistDTO item = wishlistService.getWishlistItem(id);
        if (!item.userId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cet élément ne vous appartient pas");
        }
        return ResponseEntity.ok(ApiResponse.success(item, "Élément récupéré"));
    }

    @GetMapping("/check")
    @Operation(summary = "Vérifier si un produit est dans la wishlist", description = "Vérifie si un produit spécifique est déjà dans la wishlist de l'utilisateur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vérification effectuée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    public ResponseEntity<ApiResponse<Boolean>> isProductInWishlist(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID du produit", required = true) @RequestParam Long productId) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        boolean exists = wishlistService.isProductInWishlist(currentUser.getId(), productId);
        return ResponseEntity.ok(ApiResponse.success(exists, "Vérification effectuée"));
    }

    @GetMapping("/count")
    @Operation(summary = "Récupérer le nombre d'éléments dans la wishlist", description = "Compte le nombre total d'articles dans la wishlist")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Comptage effectué avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    public ResponseEntity<ApiResponse<Long>> getWishlistCount(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        long count = wishlistService.getWishlistCount(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(count, "Comptage effectué"));
    }

    @PostMapping
    @Operation(summary = "Ajouter un produit à la wishlist", description = "Ajoute un produit à la liste de souhaits de l'utilisateur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Produit ajouté à la wishlist avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Produit invalide ou déjà dans la wishlist"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Produit non trouvé")
    })
    public ResponseEntity<ApiResponse<WishlistDTO>> addToWishlist(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID du produit", required = true) @RequestParam Long productId) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        WishlistDTO item = wishlistService.addToWishlist(currentUser.getId(), productId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(item, "Produit ajouté à la wishlist"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer un élément de la wishlist", description = "Supprime un élément spécifique de la wishlist par son ID")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Élément supprimé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Cet élément ne vous appartient pas"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Élément non trouvé")
    })
    public ResponseEntity<ApiResponse<String>> deleteWishlistItem(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID de l'élément", required = true) @PathVariable Long id) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        WishlistDTO item = wishlistService.getWishlistItem(id);
        if (!item.userId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cet élément ne vous appartient pas");
        }
        wishlistService.deleteWishlistItem(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Élément supprimé"));
    }

    @DeleteMapping
    @Operation(summary = "Supprimer un produit de la wishlist", description = "Supprime un produit spécifique de la wishlist")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Produit retiré de la wishlist avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Produit non trouvé dans la wishlist")
    })
    public ResponseEntity<ApiResponse<String>> removeFromWishlist(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID du produit", required = true) @RequestParam Long productId) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        wishlistService.removeFromWishlist(currentUser.getId(), productId);
        return ResponseEntity.ok(ApiResponse.success(null, "Produit retiré de la wishlist"));
    }

    @PatchMapping("/clear")
    @Operation(summary = "Vider la wishlist", description = "Supprime tous les éléments de la wishlist de l'utilisateur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Wishlist vidée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    public ResponseEntity<ApiResponse<String>> clearWishlist(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        wishlistService.clearWishlist(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(null, "Wishlist vidée"));
    }

    // ========== ENDPOINTS VENDEUR (PROPRE COMPTE) ==========

    @GetMapping("/vendor")
    @Operation(summary = "Récupérer la wishlist des produits du vendeur", description = "Liste les wishlists contenant les produits du vendeur connecté")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Wishlist des produits du vendeur récupérée"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux vendeurs")
    })
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<Page<WishlistDTO>>> getVendorWishlist(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Direction du tri (asc/desc)") @RequestParam(defaultValue = "desc") String sortDir) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<WishlistDTO> wishlist = wishlistService.getVendorWishlist(currentVendor.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(wishlist, "Wishlist des produits du vendeur récupérée"));
    }

    @GetMapping("/vendor/stats")
    @Operation(summary = "Récupérer les statistiques de wishlist des produits du vendeur", description = "Retourne les statistiques agrégées par produit des wishlists contenant les produits du vendeur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Statistiques récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux vendeurs")
    })
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<Page<VendorWishlistStatsDTO>>> getVendorWishlistStats(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        Pageable pageable = PageRequest.of(page, size);
        
        Page<VendorWishlistStatsDTO> stats = wishlistService.getVendorWishlistStats(currentVendor.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(stats, "Statistiques de wishlist des produits du vendeur récupérées"));
    }
}
