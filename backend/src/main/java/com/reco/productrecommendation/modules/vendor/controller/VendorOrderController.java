package com.reco.productrecommendation.modules.vendor.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.order.dto.OrderResponseDTO;
import com.reco.productrecommendation.modules.order.service.OrderService;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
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

@RestController
@RequestMapping("/api/vendors/orders")
@Tag(name = "Vendor Orders", description = "Gestion des commandes par vendeur")
public class VendorOrderController {

    private final OrderService orderService;

    public VendorOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // ========== ENDPOINTS VENDEUR (PROPRE COMPTE) ==========

    @GetMapping("/my-orders")
    @Operation(summary = "Récupérer ses propres commandes")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<Page<OrderResponseDTO>>> getMyOrders(
            @AuthenticationPrincipal Vendor currentVendor,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<OrderResponseDTO> orders = orderService.getVendorOrders(currentVendor.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(orders, "Commandes du vendeur récupérées"));
    }

    @GetMapping("/my-orders/{id}")
    @Operation(summary = "Récupérer une de ses commandes par ID")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<OrderResponseDTO>> getMyOrderById(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long id) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        OrderResponseDTO order = orderService.getVendorOrder(id, currentVendor.getId());
        
        return ResponseEntity.ok(ApiResponse.success(order, "Commande récupérée"));
    }

    @PatchMapping("/my-orders/{id}/status")
    @Operation(summary = "Mettre à jour le statut d'une de ses commandes")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<OrderResponseDTO>> updateMyOrderStatus(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long id,
            @RequestParam String status) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        OrderResponseDTO order = orderService.updateSellerOrderStatus(id, status, currentVendor.getId());
        return ResponseEntity.ok(ApiResponse.success(order, "Statut de commande mis à jour"));
    }

    // ========== ENDPOINTS ADMIN ==========

    @GetMapping("/vendor/{vendorId}")
    @Operation(summary = "Récupérer les commandes d'un vendeur spécifique (Admin)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Page<OrderResponseDTO>>> getOrdersByVendor(
            @PathVariable Long vendorId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("orderDate").descending());
        Page<OrderResponseDTO> orders = orderService.getVendorOrders(vendorId, pageable);
        return ResponseEntity.ok(ApiResponse.success(orders, "Commandes du vendeur récupérées"));
    }
}