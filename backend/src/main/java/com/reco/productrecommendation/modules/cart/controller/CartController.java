package com.reco.productrecommendation.modules.cart.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.cart.dto.CartDTO;
import com.reco.productrecommendation.modules.cart.dto.CartItemDTO;
import com.reco.productrecommendation.modules.cart.services.CartService;
import com.reco.productrecommendation.modules.cart.application.AddToCartUseCase;
import com.reco.productrecommendation.modules.cart.application.RemoveFromCartUseCase;
import com.reco.productrecommendation.modules.cart.application.UpdateCartItemUseCase;
import com.reco.productrecommendation.modules.cart.application.ClearCartUseCase;
import com.reco.productrecommendation.modules.cart.dto.AddToCartRequestDTO;
import com.reco.productrecommendation.modules.user.entity.User;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

/**
 * CartController - REST API pour la gestion du panier
 * Clean Architecture : Couche présentation, sans logique métier
 * Sécurité : Utilise l'utilisateur authentifié, jamais de userId depuis le frontend
 */
@RestController
@RequestMapping("/api/cart")
@Tag(name = "Cart", description = "Gestion du panier d'achat")
@PreAuthorize("isAuthenticated()")
public class CartController {

    private final CartService cartService;
    private final AddToCartUseCase addToCartUseCase;
    private final RemoveFromCartUseCase removeFromCartUseCase;
    private final UpdateCartItemUseCase updateCartItemUseCase;
    private final ClearCartUseCase clearCartUseCase;

    public CartController(CartService cartService,
                        AddToCartUseCase addToCartUseCase,
                        RemoveFromCartUseCase removeFromCartUseCase,
                        UpdateCartItemUseCase updateCartItemUseCase,
                        ClearCartUseCase clearCartUseCase) {
        this.cartService = cartService;
        this.addToCartUseCase = addToCartUseCase;
        this.removeFromCartUseCase = removeFromCartUseCase;
        this.updateCartItemUseCase = updateCartItemUseCase;
        this.clearCartUseCase = clearCartUseCase;
    }

    @GetMapping
    @Operation(summary = "Récupérer le panier complet de l'utilisateur connecté", description = "Retourne tous les articles du panier avec leurs détails")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Panier récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    public ResponseEntity<ApiResponse<CartDTO>> getCart(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        CartDTO cart = cartService.getCart(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(cart, "Panier récupéré avec succès"));
    }

    @PostMapping("/items")
    @Operation(summary = "Ajouter un produit au panier", description = "Ajoute un produit au panier avec une quantité spécifiée")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Produit ajouté au panier avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides ou produit indisponible"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Produit non trouvé")
    })
    public ResponseEntity<ApiResponse<CartItemDTO>> addToCart(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser,
            @Parameter(description = "Détails du produit à ajouter", required = true) @Valid @RequestBody AddToCartRequestDTO request) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        Long productId = request.productId();
        int quantity = request.quantity() != null ? request.quantity() : 1;
        CartItemDTO cartItem = addToCartUseCase.execute(currentUser.getId(), productId, quantity);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(cartItem, "Produit ajouté au panier"));
    }

    @PutMapping("/items/{productId}")
    @Operation(summary = "Mettre à jour la quantité d'un produit dans le panier", description = "Modifie la quantité d'un article existant dans le panier")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Article du panier mis à jour avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Quantité invalide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Article non trouvé dans le panier")
    })
    public ResponseEntity<ApiResponse<CartItemDTO>> updateCartItem(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID du produit", required = true) @PathVariable Long productId,
            @Parameter(description = "Nouvelle quantité", required = true) @RequestParam int quantity) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        CartItemDTO cartItem = updateCartItemUseCase.execute(currentUser.getId(), productId, quantity);
        return ResponseEntity.ok(ApiResponse.success(cartItem, "Article du panier mis à jour"));
    }

    @DeleteMapping("/items/{productId}")
    @Operation(summary = "Retirer un produit du panier", description = "Supprime un article spécifique du panier")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Produit retiré du panier avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Article non trouvé dans le panier")
    })
    public ResponseEntity<ApiResponse<String>> removeFromCart(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID du produit à retirer", required = true) @PathVariable Long productId) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        removeFromCartUseCase.execute(currentUser.getId(), productId);
        return ResponseEntity.ok(ApiResponse.success(null, "Produit retiré du panier"));
    }

    @DeleteMapping
    @Operation(summary = "Vider complètement le panier", description = "Supprime tous les articles du panier de l'utilisateur")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Panier vidé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    public ResponseEntity<ApiResponse<String>> clearCart(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        clearCartUseCase.execute(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(null, "Panier vidé avec succès"));
    }

    @GetMapping("/count")
    @Operation(summary = "Récupérer le nombre d'articles dans le panier", description = "Retourne le nombre total d'articles dans le panier")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Nombre d'articles récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    public ResponseEntity<ApiResponse<Long>> getCartItemCount(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        long count = cartService.getCartItemCount(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(count, "Nombre d'articles récupéré"));
    }

    @GetMapping("/total")
    @Operation(summary = "Récupérer le total du panier", description = "Calcule et retourne le montant total du panier")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Total du panier récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié")
    })
    public ResponseEntity<ApiResponse<java.math.BigDecimal>> getCartTotal(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        java.math.BigDecimal total = cartService.calculateTotal(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(total, "Total du panier récupéré"));
    }

    @GetMapping("/validate")
    @Operation(summary = "Valider le panier avant la commande", description = "Vérifie que tous les articles du panier sont disponibles et en stock")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Validation effectuée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Panier invalide (articles indisponibles)")
    })
    public ResponseEntity<ApiResponse<Boolean>> validateCart(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        boolean isValid = cartService.validateCart(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(isValid, "Panier valide"));
    }
}
