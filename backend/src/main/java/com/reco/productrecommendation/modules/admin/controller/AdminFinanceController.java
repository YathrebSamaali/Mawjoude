package com.reco.productrecommendation.modules.admin.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.admin.audit.entity.AdminAuditLog;
import com.reco.productrecommendation.modules.admin.audit.repository.AdminAuditLogRepository;
import com.reco.productrecommendation.modules.commission.entity.CommissionHistory;
import com.reco.productrecommendation.modules.commission.repository.CommissionHistoryRepository;
import com.reco.productrecommendation.modules.commission.service.CommissionService;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import com.reco.productrecommendation.modules.vendor.repository.VendorRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/finance")
@Tag(name = "Admin Finance Management", description = "Gestion financière par l'administrateur")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminFinanceController {

    private final OrderRepository orderRepository;
    private final VendorRepository vendorRepository;
    private final CommissionService commissionService;
    private final CommissionHistoryRepository commissionHistoryRepository;
    private final AdminAuditLogRepository adminAuditLogRepository;

    public AdminFinanceController(OrderRepository orderRepository,
                                  VendorRepository vendorRepository,
                                  CommissionService commissionService,
                                  CommissionHistoryRepository commissionHistoryRepository,
                                  AdminAuditLogRepository adminAuditLogRepository) {
        this.orderRepository = orderRepository;
        this.vendorRepository = vendorRepository;
        this.commissionService = commissionService;
        this.commissionHistoryRepository = commissionHistoryRepository;
        this.adminAuditLogRepository = adminAuditLogRepository;
    }

    @GetMapping("/stats")
    @Operation(summary = "Récupérer les statistiques financières globales", description = "Retourne les statistiques financières globales du marketplace")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Statistiques financières récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<FinanceStatsDTO>> getFinanceStats() {
        BigDecimal totalRevenue = orderRepository.sumAllTotals();
        BigDecimal monthlyRevenue = orderRepository.getTotalRevenueSince(
            LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0)
        );
        
        // Calculate marketplace commission using dynamic rate from CommissionService
        BigDecimal commissionRate = commissionService.getActiveCommissionRate();
        BigDecimal totalCommission = totalRevenue != null ? totalRevenue.multiply(commissionRate).divide(BigDecimal.valueOf(100), 2, java.math.RoundingMode.HALF_UP) : BigDecimal.ZERO;
        BigDecimal monthlyCommission = monthlyRevenue != null ? monthlyRevenue.multiply(commissionRate).divide(BigDecimal.valueOf(100), 2, java.math.RoundingMode.HALF_UP) : BigDecimal.ZERO;
        
        long totalOrders = orderRepository.count();
        long deliveredOrders = orderRepository.countByStatus(com.reco.productrecommendation.common.enums.OrderStatus.DELIVERED);
        
        FinanceStatsDTO stats = new FinanceStatsDTO(
            totalRevenue != null ? totalRevenue : BigDecimal.ZERO,
            monthlyRevenue != null ? monthlyRevenue : BigDecimal.ZERO,
            totalCommission,
            monthlyCommission,
            totalOrders,
            deliveredOrders,
            commissionRate
        );
        
        return ResponseEntity.ok(ApiResponse.success(stats, "Statistiques financières"));
    }

    @GetMapping("/transactions")
    @Operation(summary = "Récupérer les transactions", description = "Liste toutes les transactions avec filtres optionnels")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Transactions récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de pagination invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Page<TransactionDTO>>> getTransactions(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Filtrer par ID de vendeur") @RequestParam(required = false) Long vendorId,
            @Parameter(description = "Filtrer par statut") @RequestParam(required = false) String status) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Order> orders;

        if (vendorId != null) {
            orders = orderRepository.findByVendorId(vendorId, pageable);
        } else {
            orders = orderRepository.findAll(pageable);
        }

        BigDecimal rate = commissionService.getActiveCommissionRate();
        Page<TransactionDTO> transactions = orders.map(order -> {
            BigDecimal amount = order.getTotal() != null ? order.getTotal() : BigDecimal.ZERO;
            BigDecimal commission = amount.multiply(rate)
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            return new TransactionDTO(
                order.getId(),
                String.valueOf(order.getId()),
                order.getItems().stream()
                        .map(item -> item.getProduct() != null && item.getProduct().getVendor() != null ? item.getProduct().getVendor().getBusinessName() : "N/A")
                        .filter(name -> !"N/A".equals(name))
                        .findFirst()
                        .orElse("N/A"),
                order.getUser() != null ? order.getUser().getName() : "N/A",
                amount,
                commission,
                order.getStatus() != null ? order.getStatus().name() : "N/A",
                order.getCreatedAt()
            );
        });

        return ResponseEntity.ok(ApiResponse.success(transactions, "Transactions récupérées"));
    }

    @GetMapping("/refunds")
    @Operation(summary = "Récupérer les remboursements et annulations de commissions")
    public ResponseEntity<ApiResponse<Page<RefundDTO>>> getRefunds(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        List<CommissionHistory> histories = commissionHistoryRepository.findAll();

        if (status != null && !status.isBlank()) {
            histories = histories.stream()
                    .filter(history -> status.equalsIgnoreCase(history.getPaymentStatus()))
                    .collect(Collectors.toList());
        } else {
            histories = histories.stream()
                    .filter(history -> "REFUNDED".equalsIgnoreCase(history.getPaymentStatus())
                            || "CANCELLED".equalsIgnoreCase(history.getPaymentStatus()))
                    .collect(Collectors.toList());
        }

        List<RefundDTO> content = histories.stream()
                .sorted(Comparator.comparing(CommissionHistory::getCreatedAt, Comparator.nullsLast(LocalDateTime::compareTo)).reversed())
                .map(history -> new RefundDTO(
                        history.getId(),
                        history.getOrder() != null ? history.getOrder().getId() : null,
                        history.getVendor() != null ? history.getVendor().getBusinessName() : "N/A",
                        history.getGrossAmount(),
                        history.getCommissionAmount(),
                        history.getVendorNetAmount(),
                        history.getPaymentStatus(),
                        history.getRefundedAt() != null ? history.getRefundedAt() : history.getCreatedAt()
                ))
                .collect(Collectors.toList());

        int from = Math.min((int) pageable.getOffset(), content.size());
        int to = Math.min(from + pageable.getPageSize(), content.size());
        List<RefundDTO> sliced = from >= content.size() ? new ArrayList<>() : content.subList(from, to);
        Page<RefundDTO> refundPage = new PageImpl<>(sliced, pageable, content.size());

        return ResponseEntity.ok(ApiResponse.success(refundPage, "Remboursements récupérés"));
    }

    @GetMapping("/audit")
    @Operation(summary = "Récupérer l'historique financier auditable")
    public ResponseEntity<ApiResponse<Page<AdminAuditLog>>> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<AdminAuditLog> auditPage = adminAuditLogRepository.findAll(pageable);
        return ResponseEntity.ok(ApiResponse.success(auditPage, "Historique audit récupéré"));
    }

    @GetMapping("/vendor/{vendorId}/revenue")
    @Operation(summary = "Récupérer les revenus d'un vendeur", description = "Retourne les détails de revenus pour un vendeur spécifique")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Revenus du vendeur récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendeur non trouvé")
    })
    public ResponseEntity<ApiResponse<VendorRevenueDTO>> getVendorRevenue(@Parameter(description = "ID du vendeur", required = true) @PathVariable Long vendorId) {
        Vendor vendor = vendorRepository.findById(vendorId)
            .orElseThrow(() -> new RuntimeException("Vendeur non trouvé avec l'ID: " + vendorId));
        
        BigDecimal totalRevenue = vendor.getTotalRevenue();
        BigDecimal commission = totalRevenue.multiply(vendor.getCommissionRate() != null ? vendor.getCommissionRate() : BigDecimal.valueOf(0.10));
        BigDecimal netRevenue = totalRevenue.subtract(commission);
        
        VendorRevenueDTO revenue = new VendorRevenueDTO(
            vendor.getId(),
            vendor.getBusinessName(),
            totalRevenue,
            vendor.getCommissionRate() != null ? vendor.getCommissionRate() : BigDecimal.valueOf(0.10),
            commission,
            netRevenue,
            vendor.getTotalSales()
        );
        
        return ResponseEntity.ok(ApiResponse.success(revenue, "Revenus du vendeur"));
    }

    @GetMapping("/category-revenue")
    @Operation(summary = "Récupérer les revenus par catégorie", description = "Retourne les revenus par catégorie de produits")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Revenus par catégorie récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<List<CategoryRevenueDTO>>> getCategoryRevenue() {
        // Query revenue by category from order items
        List<Object[]> categoryRevenueData = orderRepository.findRevenueByCategory();
        
        BigDecimal totalRevenue = categoryRevenueData.stream()
            .map(row -> (BigDecimal) row[1])
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        List<CategoryRevenueDTO> categoryRevenue = categoryRevenueData.stream()
            .map(row -> {
                String category = (String) row[0];
                BigDecimal amount = (BigDecimal) row[1];
                BigDecimal percentage = totalRevenue.compareTo(BigDecimal.ZERO) > 0 
                    ? amount.multiply(BigDecimal.valueOf(100)).divide(totalRevenue, 2, java.math.RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;
                return new CategoryRevenueDTO(category, amount, percentage.intValue());
            })
            .sorted((a, b) -> b.amount.compareTo(a.amount))
            .collect(Collectors.toList());
        
        return ResponseEntity.ok(ApiResponse.success(categoryRevenue, "Revenus par catégorie"));
    }

    record FinanceStatsDTO(
        BigDecimal totalRevenue,
        BigDecimal monthlyRevenue,
        BigDecimal totalCommission,
        BigDecimal monthlyCommission,
        long totalOrders,
        long deliveredOrders,
        BigDecimal commissionRate
    ) {}

    record TransactionDTO(
        Long id,
        String orderNumber,
        String vendorName,
        String customerName,
        BigDecimal amount,
        BigDecimal commission,
        String status,
        LocalDateTime createdAt
    ) {}

    record VendorRevenueDTO(
        Long vendorId,
        String vendorName,
        BigDecimal totalRevenue,
        BigDecimal commissionRate,
        BigDecimal commissionAmount,
        BigDecimal netRevenue,
        long totalSales
    ) {}

    record RefundDTO(
        Long historyId,
        Long orderId,
        String vendorName,
        BigDecimal grossAmount,
        BigDecimal commissionAmount,
        BigDecimal netAmount,
        String paymentStatus,
        LocalDateTime refundedAt
    ) {}

    record CategoryRevenueDTO(
        String category,
        BigDecimal amount,
        int percentage
    ) {}
}
