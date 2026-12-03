package com.reco.productrecommendation.modules.order.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.order.dto.OrderItemDTO;
import com.reco.productrecommendation.modules.order.service.OrderItemService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * OrderItemController - Gestion des articles de commande
 */
@RestController
@RequestMapping("/api/orders/{orderId}/items")
@Tag(name = "Order Items", description = "Gestion des articles de commande")
public class OrderItemController {

    @Autowired
    private OrderItemService orderItemService;

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Récupérer tous les articles d'une commande")
    public ResponseEntity<ApiResponse<List<OrderItemDTO>>> getOrderItems(
            @Parameter(description = "ID de la commande") @PathVariable Long orderId) {
        List<OrderItemDTO> items = orderItemService.getOrderItems(orderId);
        return ResponseEntity.ok(ApiResponse.success(items, "Articles récupérés"));
    }

    @GetMapping("/{itemId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Récupérer un article de commande")
    public ResponseEntity<ApiResponse<OrderItemDTO>> getOrderItem(
            @Parameter(description = "ID de la commande") @PathVariable Long orderId,
            @Parameter(description = "ID de l'article") @PathVariable Long itemId) {
        OrderItemDTO item = orderItemService.getOrderItemById(itemId);
        return ResponseEntity.ok(ApiResponse.success(item, "Article récupéré"));
    }

    @PutMapping("/{itemId}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Mettre à jour la quantité d'un article")
    public ResponseEntity<ApiResponse<OrderItemDTO>> updateOrderItem(
            @Parameter(description = "ID de la commande") @PathVariable Long orderId,
            @Parameter(description = "ID de l'article") @PathVariable Long itemId,
            @Parameter(description = "Nouvelle quantité") @RequestParam @NotNull @Min(1) int quantity) {
        OrderItemDTO item = orderItemService.updateOrderItem(itemId, quantity);
        return ResponseEntity.ok(ApiResponse.success(item, "Article mis à jour"));
    }

    @DeleteMapping("/{itemId}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Supprimer un article de commande")
    public ResponseEntity<ApiResponse<String>> deleteOrderItem(
            @Parameter(description = "ID de la commande") @PathVariable Long orderId,
            @Parameter(description = "ID de l'article") @PathVariable Long itemId) {
        orderItemService.deleteOrderItem(itemId);
        return ResponseEntity.ok(ApiResponse.success(null, "Article supprimé"));
    }
}
