package com.reco.productrecommendation.modules.admin.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.common.enums.VendorStatus;
import com.reco.productrecommendation.modules.admin.dto.DashboardAlertsDTO;
import com.reco.productrecommendation.modules.admin.dto.DashboardMetricsDTO;
import com.reco.productrecommendation.modules.admin.dto.RecentOrderDTO;
import com.reco.productrecommendation.modules.admin.dto.RecentUserDTO;
import com.reco.productrecommendation.modules.admin.dto.RecentVendorDTO;
import com.reco.productrecommendation.modules.admin.dto.TopVendorDTO;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.user.repository.UserRepository;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import com.reco.productrecommendation.modules.vendor.repository.VendorRepository;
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
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/admin/dashboard")
@Tag(name = "Admin Dashboard", description = "Métriques et statistiques du tableau de bord admin")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminDashboardController {

    private final UserRepository userRepository;
    private final VendorRepository vendorRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    public AdminDashboardController(
            UserRepository userRepository,
            VendorRepository vendorRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository) {
        this.userRepository = userRepository;
        this.vendorRepository = vendorRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
    }

    @GetMapping("/metrics")
    @Operation(summary = "Récupérer les métriques globales du tableau de bord", description = "Retourne les statistiques globales pour le tableau de bord admin avec filtrage par période")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Métriques globales récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<DashboardMetricsDTO>> getDashboardMetrics(
            @Parameter(description = "Période: today, 7days, 30days, 3months, 12months, custom") 
            @RequestParam(defaultValue = "30days") String period,
            @Parameter(description = "Date de début (format ISO)") 
            @RequestParam(required = false) LocalDateTime startDate,
            @Parameter(description = "Date de fin (format ISO)") 
            @RequestParam(required = false) LocalDateTime endDate) {
        
        // Calculate date range based on period
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime periodStart;
        LocalDateTime periodEnd = now;
        
        switch (period.toLowerCase()) {
            case "today":
                periodStart = now.withHour(0).withMinute(0).withSecond(0).withNano(0);
                break;
            case "7days":
                periodStart = now.minusDays(7);
                break;
            case "30days":
                periodStart = now.minusDays(30);
                break;
            case "3months":
                periodStart = now.minusMonths(3);
                break;
            case "12months":
                periodStart = now.minusMonths(12);
                break;
            case "custom":
                periodStart = startDate != null ? startDate : now.minusDays(30);
                periodEnd = endDate != null ? endDate : now;
                break;
            default:
                periodStart = now.minusDays(30);
        }
        
        // Count users (fixed: filter by deletedAt IS NULL)
        long totalUsers = userRepository.countByDeletedAtIsNull();
        long activeUsers = userRepository.findByIsActiveTrueAndDeletedAtIsNull(Pageable.unpaged()).getTotalElements();
        long totalClients = userRepository.countByRoleAndDeletedAtIsNull();

        // Count vendors by status
        long totalVendors = vendorRepository.count();
        long pendingVendors = vendorRepository.findByStatusAndDeletedAtIsNull(VendorStatus.PENDING, Pageable.unpaged()).getTotalElements();
        long approvedVendors = vendorRepository.findByStatusAndDeletedAtIsNull(VendorStatus.APPROVED, Pageable.unpaged()).getTotalElements();
        long rejectedVendors = vendorRepository.findByStatusAndDeletedAtIsNull(VendorStatus.REJECTED, Pageable.unpaged()).getTotalElements();
        long suspendedVendors = vendorRepository.findByStatusAndDeletedAtIsNull(VendorStatus.SUSPENDED, Pageable.unpaged()).getTotalElements();

        // Count products
        long totalProducts = productRepository.count();
        long activeProducts = productRepository.countByIsAvailableTrue();
        long inactiveProducts = totalProducts - activeProducts;
        
        // Count low stock and out of stock products
        long lowStockProducts = productRepository.countByStockLessThanEqualAndStockGreaterThan(10);
        long outOfStockProducts = productRepository.countByStockEquals();

        // Count orders within period
        long totalOrders = orderRepository.countByCreatedAtBetween(periodStart, periodEnd);
        long pendingOrders = orderRepository.countByStatusAndCreatedAtBetween(
            com.reco.productrecommendation.common.enums.OrderStatus.PENDING, periodStart, periodEnd);
        long processingOrders = orderRepository.countByStatusAndCreatedAtBetween(
            com.reco.productrecommendation.common.enums.OrderStatus.PROCESSING, periodStart, periodEnd);
        long shippedOrders = orderRepository.countByStatusAndCreatedAtBetween(
            com.reco.productrecommendation.common.enums.OrderStatus.SHIPPED, periodStart, periodEnd);
        long deliveredOrders = orderRepository.countByStatusAndCreatedAtBetween(
            com.reco.productrecommendation.common.enums.OrderStatus.DELIVERED, periodStart, periodEnd);
        long cancelledOrders = orderRepository.countByStatusAndCreatedAtBetween(
            com.reco.productrecommendation.common.enums.OrderStatus.CANCELLED, periodStart, periodEnd);

        // Calculate revenue within period
        BigDecimal totalRevenue = orderRepository.getTotalRevenueBetween(periodStart, periodEnd);
        BigDecimal monthlyRevenue = orderRepository.getTotalRevenueSince(LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0));

        // Calculate commissions (simplified - should use CommissionHistoryRepository for accurate data)
        BigDecimal totalCommissions = totalRevenue != null ? totalRevenue.multiply(new BigDecimal("0.10")) : BigDecimal.ZERO;
        BigDecimal monthlyCommissions = monthlyRevenue != null ? monthlyRevenue.multiply(new BigDecimal("0.10")) : BigDecimal.ZERO;
        
        // Placeholder values for returns, refunds, disputes (would need proper repositories)
        BigDecimal totalRefunds = BigDecimal.ZERO;
        long totalReturns = 0L;
        long totalDisputes = 0L;
        long activeDeliveries = shippedOrders; // Assuming shipped orders are in active delivery

        DashboardMetricsDTO metrics = new DashboardMetricsDTO(
            totalUsers,
            activeUsers,
            totalClients,
            totalVendors,
            pendingVendors,
            approvedVendors,
            rejectedVendors,
            suspendedVendors,
            approvedVendors, // Active shops = approved vendors
            totalProducts,
            activeProducts,
            inactiveProducts,
            lowStockProducts,
            outOfStockProducts,
            totalOrders,
            pendingOrders,
            processingOrders,
            shippedOrders,
            deliveredOrders,
            cancelledOrders,
            activeDeliveries,
            totalRevenue != null ? totalRevenue : BigDecimal.ZERO,
            monthlyRevenue != null ? monthlyRevenue : BigDecimal.ZERO,
            totalCommissions,
            monthlyCommissions,
            totalRefunds,
            totalReturns,
            totalDisputes,
            periodStart,
            periodEnd
        );

        return ResponseEntity.ok(ApiResponse.success(metrics, "Métriques du tableau de bord"));
    }

    @GetMapping("/recent-orders")
    @Operation(summary = "Récupérer les commandes récentes", description = "Retourne les commandes les plus récentes")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Commandes récentes récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<List<RecentOrderDTO>>> getRecentOrders(
            @Parameter(description = "Nombre de commandes à retourner") @RequestParam(defaultValue = "10") int limit) {
        
        Pageable pageable = PageRequest.of(0, limit, Sort.by("createdAt").descending());
        Page<Order> recentOrders = orderRepository.findAll(pageable);
        
        List<RecentOrderDTO> orderDTOs = recentOrders.getContent().stream()
            .map(order -> new RecentOrderDTO(
                order.getId(),
                String.valueOf(order.getId()),
                order.getUser() != null ? order.getUser().getName() : "N/A",
                order.getTotal(),
                order.getStatus() != null ? order.getStatus().name() : "N/A",
                order.getCreatedAt()
            ))
            .toList();
        
        return ResponseEntity.ok(ApiResponse.success(orderDTOs, "Commandes récentes"));
    }

    @GetMapping("/recent-vendors")
    @Operation(summary = "Récupérer les vendeurs récents", description = "Retourne les vendeurs les plus récemment ajoutés")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeurs récents récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<List<RecentVendorDTO>>> getRecentVendors(
            @Parameter(description = "Nombre de vendeurs à retourner") @RequestParam(defaultValue = "10") int limit) {
        
        Pageable pageable = PageRequest.of(0, limit, Sort.by("createdAt").descending());
        Page<Vendor> recentVendors = vendorRepository.findAllByDeletedAtIsNull(pageable);
        
        List<RecentVendorDTO> vendorDTOs = recentVendors.getContent().stream()
            .map(vendor -> new RecentVendorDTO(
                vendor.getId(),
                vendor.getBusinessName(),
                vendor.getEmail(),
                vendor.getStatus(),
                vendor.getCreatedAt()
            ))
            .toList();
        
        return ResponseEntity.ok(ApiResponse.success(vendorDTOs, "Vendeurs récents"));
    }

    @GetMapping("/recent-users")
    @Operation(summary = "Récupérer les utilisateurs récents", description = "Retourne les utilisateurs les plus récemment inscrits")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Utilisateurs récents récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<List<RecentUserDTO>>> getRecentUsers(
            @Parameter(description = "Nombre d'utilisateurs à retourner") @RequestParam(defaultValue = "10") int limit) {
        
        Pageable pageable = PageRequest.of(0, limit, Sort.by("createdAt").descending());
        Page<com.reco.productrecommendation.modules.user.entity.User> recentUsers = userRepository.findRecentUsers(pageable);
        
        List<RecentUserDTO> userDTOs = recentUsers.getContent().stream()
            .map(user -> new RecentUserDTO(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getCreatedAt()
            ))
            .toList();
        
        return ResponseEntity.ok(ApiResponse.success(userDTOs, "Utilisateurs récents"));
    }

    @GetMapping("/top-products")
    @Operation(summary = "Récupérer les produits les plus vendus", description = "Retourne les top produits par quantité vendue")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Top produits récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<List<com.reco.productrecommendation.modules.analytics.dto.BestSellingProductDTO>>> getTopProducts(
            @Parameter(description = "Nombre de produits à retourner") @RequestParam(defaultValue = "10") int limit) {
        
        Pageable pageable = PageRequest.of(0, limit);
        List<com.reco.productrecommendation.modules.analytics.dto.BestSellingProductDTO> topProducts = orderRepository.findTopSellingProducts(pageable);
        
        return ResponseEntity.ok(ApiResponse.success(topProducts, "Top produits"));
    }

    @GetMapping("/top-vendors")
    @Operation(summary = "Récupérer les vendeurs les plus performants", description = "Retourne les top vendeurs par revenu")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Top vendeurs récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<List<TopVendorDTO>>> getTopVendors(
            @Parameter(description = "Nombre de vendeurs à retourner") @RequestParam(defaultValue = "10") int limit) {
        
        Pageable pageable = PageRequest.of(0, limit, Sort.by("totalRevenue").descending());
        Page<Vendor> topVendors = vendorRepository.findAllByDeletedAtIsNull(pageable);
        
        List<TopVendorDTO> vendorDTOs = topVendors.getContent().stream()
            .map(vendor -> new TopVendorDTO(
                vendor.getId(),
                vendor.getBusinessName(),
                vendor.getEmail(),
                vendor.getTotalRevenue() != null ? vendor.getTotalRevenue() : BigDecimal.ZERO,
                vendor.getTotalSales(),
                vendor.getStatus()
            ))
            .toList();
        
        return ResponseEntity.ok(ApiResponse.success(vendorDTOs, "Top vendeurs"));
    }

    @GetMapping("/alerts")
    @Operation(summary = "Récupérer les alertes importantes", description = "Retourne les alertes pour le dashboard admin")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Alertes récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<DashboardAlertsDTO>> getAlerts() {
        // Count low stock products
        long lowStockProducts = productRepository.countByIsAvailableTrue() - productRepository.count(); // Simplified, should use proper query
        
        // Count suspended vendors
        long suspendedVendors = vendorRepository.findByStatusAndDeletedAtIsNull(VendorStatus.SUSPENDED, Pageable.unpaged()).getTotalElements();
        
        // Count pending vendors
        long pendingVendors = vendorRepository.findByStatusAndDeletedAtIsNull(VendorStatus.PENDING, Pageable.unpaged()).getTotalElements();
        
        DashboardAlertsDTO alerts = new DashboardAlertsDTO(
            lowStockProducts,
            suspendedVendors,
            pendingVendors
        );
        
        return ResponseEntity.ok(ApiResponse.success(alerts, "Alertes du tableau de bord"));
    }

    @GetMapping("/revenue-chart")
    @Operation(summary = "Récupérer les données de revenus pour le graphique", description = "Retourne les données de revenus pour une période donnée")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Données de revenus récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de période invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<List<RevenueDataPoint>>> getRevenueChart(
            @Parameter(description = "Période de temps (ex: 6 mois)") @RequestParam(defaultValue = "6") int months) {
        
        List<RevenueDataPoint> revenueData = new java.util.ArrayList<>();
        
        // Query monthly revenue data for the specified number of months
        for (int i = months - 1; i >= 0; i--) {
            LocalDateTime startDate = LocalDateTime.now().minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
            LocalDateTime endDate = startDate.plusMonths(1).minusDays(1).withHour(23).withMinute(59).withSecond(59);
            
            BigDecimal monthlyRevenue = orderRepository.getTotalRevenueBetween(startDate, endDate);
            
            // Format month name in French
            java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter.ofPattern("MMMM yyyy", java.util.Locale.FRENCH);
            String monthName = startDate.format(formatter);
            monthName = monthName.substring(0, 1).toUpperCase() + monthName.substring(1);
            
            revenueData.add(new RevenueDataPoint(monthName, monthlyRevenue != null ? monthlyRevenue : BigDecimal.ZERO));
        }
        
        return ResponseEntity.ok(ApiResponse.success(revenueData, "Données de revenus"));
    }

    @GetMapping("/evolution-chart")
    @Operation(summary = "Récupérer les données d'évolution des ventes et commandes", description = "Retourne les données d'évolution pour une période donnée")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Données d'évolution récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de période invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<List<EvolutionDataPoint>>> getEvolutionChart(
            @Parameter(description = "Période: today, 7days, 30days, 3months, 12months, custom") 
            @RequestParam(defaultValue = "30days") String period,
            @Parameter(description = "Date de début (format ISO)") 
            @RequestParam(required = false) LocalDateTime startDate,
            @Parameter(description = "Date de fin (format ISO)") 
            @RequestParam(required = false) LocalDateTime endDate) {
        
        // Calculate date range based on period
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime periodStart;
        LocalDateTime periodEnd = now;
        
        switch (period.toLowerCase()) {
            case "today":
                periodStart = now.withHour(0).withMinute(0).withSecond(0).withNano(0);
                break;
            case "7days":
                periodStart = now.minusDays(7);
                break;
            case "30days":
                periodStart = now.minusDays(30);
                break;
            case "3months":
                periodStart = now.minusMonths(3);
                break;
            case "12months":
                periodStart = now.minusMonths(12);
                break;
            case "custom":
                periodStart = startDate != null ? startDate : now.minusDays(30);
                periodEnd = endDate != null ? endDate : now;
                break;
            default:
                periodStart = now.minusDays(30);
        }
        
        List<EvolutionDataPoint> evolutionData = new java.util.ArrayList<>();
        
        // Determine grouping based on period
        boolean groupByDay = period.equals("today") || period.equals("7days");
        boolean groupByMonth = period.equals("12months");
        
        if (groupByDay) {
            // Group by day
            LocalDateTime current = periodStart;
            while (!current.isAfter(periodEnd)) {
                LocalDateTime dayEnd = current.withHour(23).withMinute(59).withSecond(59);
                
                BigDecimal dayRevenue = orderRepository.getTotalRevenueBetween(current, dayEnd);
                long dayOrders = orderRepository.countByCreatedAtBetween(current, dayEnd);
                
                java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter.ofPattern("dd/MM", java.util.Locale.FRENCH);
                String label = current.format(formatter);
                
                evolutionData.add(new EvolutionDataPoint(
                    label,
                    dayRevenue != null ? dayRevenue : BigDecimal.ZERO,
                    dayOrders
                ));
                
                current = current.plusDays(1).withHour(0).withMinute(0).withSecond(0);
            }
        } else if (groupByMonth) {
            // Group by month
            for (int i = 0; i < 12; i++) {
                LocalDateTime monthStart = periodStart.plusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
                LocalDateTime monthEnd = monthStart.plusMonths(1).minusDays(1).withHour(23).withMinute(59).withSecond(59);
                
                if (monthStart.isAfter(periodEnd)) break;
                
                BigDecimal monthRevenue = orderRepository.getTotalRevenueBetween(monthStart, monthEnd);
                long monthOrders = orderRepository.countByCreatedAtBetween(monthStart, monthEnd);
                
                java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter.ofPattern("MMMM yyyy", java.util.Locale.FRENCH);
                String label = monthStart.format(formatter);
                label = label.substring(0, 1).toUpperCase() + label.substring(1);
                
                evolutionData.add(new EvolutionDataPoint(
                    label,
                    monthRevenue != null ? monthRevenue : BigDecimal.ZERO,
                    monthOrders
                ));
            }
        } else {
            // Group by week for 30days and 3months
            LocalDateTime current = periodStart;
            int weekNum = 1;
            while (!current.isAfter(periodEnd)) {
                LocalDateTime weekEnd = current.plusDays(6).withHour(23).withMinute(59).withSecond(59);
                if (weekEnd.isAfter(periodEnd)) {
                    weekEnd = periodEnd;
                }
                
                BigDecimal weekRevenue = orderRepository.getTotalRevenueBetween(current, weekEnd);
                long weekOrders = orderRepository.countByCreatedAtBetween(current, weekEnd);
                
                evolutionData.add(new EvolutionDataPoint(
                    "Sem " + weekNum++,
                    weekRevenue != null ? weekRevenue : BigDecimal.ZERO,
                    weekOrders
                ));
                
                current = weekEnd.plusDays(1).withHour(0).withMinute(0).withSecond(0);
            }
        }
        
        return ResponseEntity.ok(ApiResponse.success(evolutionData, "Données d'évolution"));
    }

    record RevenueDataPoint(
        String month,
        BigDecimal revenue
    ) {}

    record EvolutionDataPoint(
        String label,
        BigDecimal revenue,
        long orders
    ) {}
}
