package com.reco.productrecommendation.modules.order.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.order.dto.MultiOrderResponseDTO;
import com.reco.productrecommendation.modules.order.dto.OrderCheckoutRequestDTO;
import com.reco.productrecommendation.modules.order.dto.OrderResponseDTO;
import com.reco.productrecommendation.modules.order.service.OrderService;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/orders")
@Tag(name = "Orders", description = "Gestion des commandes")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping("/from-cart")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Créer une commande à partir du panier (multi-vendeurs)", description = "Crée une ou plusieurs commandes à partir du panier de l'utilisateur, une par vendeur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Commande(s) créée(s) avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Panier invalide ou données incorrectes"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Utilisateur ou panier non trouvé")
    })
    public ResponseEntity<ApiResponse<MultiOrderResponseDTO>> createOrderFromCart(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @org.springframework.security.core.annotation.AuthenticationPrincipal com.reco.productrecommendation.modules.user.entity.User currentUser,
            @Parameter(description = "Informations de checkout (adresse, livraison, etc.)") @Valid @RequestBody(required = false) OrderCheckoutRequestDTO request) {
        // Récupérer userId depuis l'utilisateur authentifié pour éviter l'usurpation
        Long userId = currentUser != null ? currentUser.getId() : null;
        MultiOrderResponseDTO multiOrder = orderService.createOrderFromCart(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(multiOrder, "Commande(s) créée(s) à partir du panier"));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Récupérer une commande par ID", description = "Retourne les détails complets d'une commande spécifique")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Commande récupérée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé à cette commande"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Commande non trouvée")
    })
    public ResponseEntity<ApiResponse<OrderResponseDTO>> getOrderById(
            @Parameter(description = "Utilisateur authentifié", hidden = true) @org.springframework.security.core.annotation.AuthenticationPrincipal com.reco.productrecommendation.modules.user.entity.User currentUser,
            @Parameter(description = "ID de la commande", required = true) @PathVariable Long id) {
        OrderResponseDTO order = orderService.getOrderById(id);
        
        // Verify user can access this order
        if (currentUser != null && !order.userId().equals(currentUser.getId()) && 
            !currentUser.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
            // Check if user is a vendor and order contains their products
            boolean isVendorOrder = order.items() != null && order.items().stream()
                .anyMatch(item -> {
                    // Assuming product has vendorId - need to verify this logic
                    return false; // Placeholder - implement proper vendor check
                });
            
            if (!isVendorOrder) {
                throw new org.springframework.web.server.ResponseStatusException(HttpStatus.FORBIDDEN, "Cette commande ne vous appartient pas");
            }
        }
        
        return ResponseEntity.ok(ApiResponse.success(order, "Commande récupérée"));
    }

    @GetMapping("/vendor")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    @Operation(summary = "Récupérer les commandes contenant les produits du vendeur", description = "Liste toutes les commandes qui contiennent des produits du vendeur connecté")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Commandes vendeur récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux vendeurs")
    })
    public ResponseEntity<ApiResponse<Page<OrderResponseDTO>>> getVendorOrders(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Vendeur authentifié", hidden = true) @org.springframework.security.core.annotation.AuthenticationPrincipal Vendor currentVendor) {
        Pageable pageable = PageRequest.of(page, size);
        Page<OrderResponseDTO> orders = orderService.getVendorOrders(currentVendor.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(orders, "Commandes vendeur récupérées"));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("#userId == principal.id or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Récupérer les commandes d'un utilisateur", description = "Liste toutes les commandes d'un utilisateur spécifique")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Commandes utilisateur récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé (seul l'utilisateur ou admin)")
    })
    public ResponseEntity<ApiResponse<Page<OrderResponseDTO>>> getUserOrders(
            @Parameter(description = "ID de l'utilisateur", required = true) @PathVariable Long userId,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<OrderResponseDTO> orders = orderService.getUserOrders(userId, pageable);
        return ResponseEntity.ok(ApiResponse.success(orders, "Commandes utilisateur récupérées"));
    }

    @GetMapping("/{id}/total")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Récupérer le total d'une commande", description = "Calcule et retourne le montant total d'une commande")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Total de la commande récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Commande non trouvée")
    })
    public ResponseEntity<ApiResponse<BigDecimal>> getOrderTotal(
            @Parameter(description = "ID de la commande", required = true) @PathVariable Long id) {
        BigDecimal total = orderService.getOrderTotal(id);
        return ResponseEntity.ok(ApiResponse.success(total, "Total de la commande"));
    }

    @GetMapping("/user/{userId}/count")
    @PreAuthorize("#userId == principal.id or hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Récupérer le nombre de commandes d'un utilisateur", description = "Compte le total de commandes d'un utilisateur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Nombre de commandes récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé")
    })
    public ResponseEntity<ApiResponse<Long>> getUserOrderCount(
            @Parameter(description = "ID de l'utilisateur", required = true) @PathVariable Long userId) {
        long count = orderService.getUserOrderCount(userId);
        return ResponseEntity.ok(ApiResponse.success(count, "Nombre de commandes"));
    }

    @PatchMapping("/vendor/{id}/status")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    @Operation(summary = "Mettre à jour le statut d'une commande pour un vendeur", description = "Permet au vendeur de modifier le statut d'une commande contenant ses produits")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Statut mis à jour avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Statut invalide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé ou commande non liée au vendeur"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Commande non trouvée")
    })
    public ResponseEntity<ApiResponse<OrderResponseDTO>> updateVendorOrderStatus(
            @Parameter(description = "ID de la commande", required = true) @PathVariable Long id,
            @Parameter(description = "Nouveau statut (PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED)", required = true) @RequestParam String status,
            @Parameter(description = "Vendeur authentifié", hidden = true) @org.springframework.security.core.annotation.AuthenticationPrincipal Vendor currentVendor) {
        OrderResponseDTO order = orderService.updateSellerOrderStatus(id, status, currentVendor.getId());
        return ResponseEntity.ok(ApiResponse.success(order, "Statut mis à jour"));
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Annuler une commande", description = "Annule une commande si elle est encore annulable")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Commande annulée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Commande ne peut pas être annulée"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Commande non trouvée")
    })
    public ResponseEntity<ApiResponse<String>> cancelOrder(
            @Parameter(description = "ID de la commande", required = true) @PathVariable Long id) {
        orderService.cancelOrder(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Commande annulée"));
    }
}