package com.reco.productrecommendation.modules.admin.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.common.enums.OrderStatus;
import com.reco.productrecommendation.modules.order.dto.OrderResponseDTO;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.mapper.OrderMapper;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.order.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/orders")
@Tag(name = "Admin Order Management", description = "Supervision des commandes par l'administrateur")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
@Transactional(readOnly = true)
public class AdminOrderController {

    private final OrderRepository orderRepository;
    private final OrderMapper orderMapper;
    private final OrderService orderService;

    public AdminOrderController(OrderRepository orderRepository, OrderMapper orderMapper, OrderService orderService) {
        this.orderRepository = orderRepository;
        this.orderMapper = orderMapper;
        this.orderService = orderService;
    }

    @GetMapping
    @Operation(summary = "Récupérer toutes les commandes", description = "Liste toutes les commandes avec filtres optionnels")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Commandes récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de pagination invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Page<OrderResponseDTO>>> getAllOrders(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Direction du tri (desc/asc)") @RequestParam(defaultValue = "desc") String sortDir,
            @Parameter(description = "Filtrer par statut") @RequestParam(required = false) String status,
            @Parameter(description = "Filtrer par ID de vendeur") @RequestParam(required = false) Long vendorId,
            @Parameter(description = "Filtrer par ID d'utilisateur") @RequestParam(required = false) Long userId) {
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<Order> orders;
        if (status != null && !status.isBlank()) {
            try {
                OrderStatus orderStatus = OrderStatus.valueOf(status.toUpperCase());
                orders = orderRepository.findByStatus(orderStatus, pageable);
            } catch (IllegalArgumentException e) {
                orders = orderRepository.findAll(pageable);
            }
        } else {
            orders = orderRepository.findAll(pageable);
        }
        
        Page<OrderResponseDTO> orderDTOs = orders.map(orderMapper::toResponseDTO);
        
        return ResponseEntity.ok(ApiResponse.success(orderDTOs, "Commandes récupérées avec succès"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer une commande par ID", description = "Retourne les détails complets d'une commande")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Commande récupérée avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Commande non trouvée")
    })
    public ResponseEntity<ApiResponse<OrderResponseDTO>> getOrderById(@Parameter(description = "ID de la commande", required = true) @PathVariable Long id) {
        Order order = orderRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Commande non trouvée avec l'ID: " + id));
        OrderResponseDTO orderDTO = orderMapper.toResponseDTO(order);
        
        return ResponseEntity.ok(ApiResponse.success(orderDTO, "Commande récupérée avec succès"));
    }

    @PatchMapping("/{id}/status")
    @Transactional(readOnly = false)
    @Operation(summary = "Mettre à jour le statut d'une commande globale", description = "Permet à l'admin de modifier le statut global d'une commande")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Statut mis à jour avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Statut invalide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Commande non trouvée")
    })
    public ResponseEntity<ApiResponse<OrderResponseDTO>> updateOrderStatus(
            @Parameter(description = "ID de la commande", required = true) @PathVariable Long id,
            @Parameter(description = "Nouveau statut global de la commande", required = true) @RequestParam String status) {
        OrderResponseDTO updated = orderService.updateOrderStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success(updated, "Statut de la commande mis à jour"));
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "Récupérer les commandes par statut", description = "Liste toutes les commandes d'un statut spécifique")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Commandes filtrées par statut récupérées"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Statut invalide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Page<OrderResponseDTO>>> getOrdersByStatus(
            @Parameter(description = "Statut de la commande", required = true) @PathVariable String status,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        OrderStatus orderStatus = OrderStatus.valueOf(status.toUpperCase());
        Page<Order> orders = orderRepository.findByStatus(orderStatus, pageable);
        Page<OrderResponseDTO> orderDTOs = orders.map(orderMapper::toResponseDTO);
        
        return ResponseEntity.ok(ApiResponse.success(orderDTOs, "Commandes filtrées par statut"));
    }

    @GetMapping("/vendor/{vendorId}")
    @Operation(summary = "Récupérer les commandes par vendeur", description = "Liste toutes les commandes d'un vendeur spécifique")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Commandes du vendeur récupérées"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Page<OrderResponseDTO>>> getOrdersByVendor(
            @Parameter(description = "ID du vendeur", required = true) @PathVariable Long vendorId,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Order> orders = orderRepository.findByVendorId(vendorId, pageable);
        Page<OrderResponseDTO> orderDTOs = orders.map(orderMapper::toResponseDTO);
        
        return ResponseEntity.ok(ApiResponse.success(orderDTOs, "Commandes du vendeur"));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Récupérer les commandes par client", description = "Liste toutes les commandes d'un client spécifique")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Commandes du client récupérées"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Page<OrderResponseDTO>>> getOrdersByUser(
            @Parameter(description = "ID du client", required = true) @PathVariable Long userId,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Order> orders = orderRepository.findByUser_Id(userId, pageable);
        Page<OrderResponseDTO> orderDTOs = orders.map(orderMapper::toResponseDTO);
        
        return ResponseEntity.ok(ApiResponse.success(orderDTOs, "Commandes du client"));
    }

    @GetMapping("/stats/summary")
    @Operation(summary = "Statistiques globales des commandes", description = "Retourne les statistiques agrégées des commandes")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Statistiques des commandes récupérées"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<OrderStatsSummary>> getOrderStats() {
        long totalOrders = orderRepository.count();
        long pendingOrders = orderRepository.countByStatus(OrderStatus.PENDING);
        long processingOrders = orderRepository.countByStatus(OrderStatus.PROCESSING);
        long shippedOrders = orderRepository.countByStatus(OrderStatus.SHIPPED);
        long deliveredOrders = orderRepository.countByStatus(OrderStatus.DELIVERED);
        long cancelledOrders = orderRepository.countByStatus(OrderStatus.CANCELLED);
        
        OrderStatsSummary stats = new OrderStatsSummary(
            totalOrders,
            pendingOrders,
            processingOrders,
            shippedOrders,
            deliveredOrders,
            cancelledOrders
        );
        
        return ResponseEntity.ok(ApiResponse.success(stats, "Statistiques des commandes"));
    }

    record OrderStatsSummary(
        long totalOrders,
        long pendingOrders,
        long processingOrders,
        long shippedOrders,
        long deliveredOrders,
        long cancelledOrders
    ) {}
}
