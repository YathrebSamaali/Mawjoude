package com.reco.productrecommendation.modules.vendor.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.vendor.dto.VendorStatsDTO;
import com.reco.productrecommendation.modules.vendor.dto.VendorAnalyticsDTO;
import com.reco.productrecommendation.modules.vendor.dto.VendorTimeSeriesStatsDTO;
import com.reco.productrecommendation.modules.vendor.dto.VendorProductPerformanceDTO;
import com.reco.productrecommendation.modules.vendor.dto.VendorSalesByCategoryDTO;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import com.reco.productrecommendation.modules.vendor.service.VendorService;
import com.reco.productrecommendation.modules.vendor.service.VendorAnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@RestController
@RequestMapping("/api/vendors/stats")
@Tag(name = "Vendor Statistics", description = "Statistiques des vendeurs")
public class VendorStatsController {

    private final VendorService vendorService;
    private final VendorAnalyticsService vendorAnalyticsService;

    public VendorStatsController(VendorService vendorService, VendorAnalyticsService vendorAnalyticsService) {
        this.vendorService = vendorService;
        this.vendorAnalyticsService = vendorAnalyticsService;
    }

    @GetMapping("/me")
    @Operation(summary = "Récupérer ses propres statistiques")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<VendorStatsDTO>> getMyStats(
            @AuthenticationPrincipal Vendor currentVendor) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        VendorStatsDTO stats = buildVendorStats(currentVendor);
        return ResponseEntity.ok(ApiResponse.success(stats, "Statistiques récupérées"));
    }

    @GetMapping("/{vendorId}")
    @Operation(summary = "Récupérer les statistiques d'un vendeur (Admin)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<VendorStatsDTO>> getVendorStats(@PathVariable Long vendorId) {
        
        Vendor vendor = vendorService.getVendorById(vendorId);
        VendorStatsDTO stats = buildVendorStats(vendor);
        return ResponseEntity.ok(ApiResponse.success(stats, "Statistiques récupérées"));
    }

    @GetMapping("/me/analytics")
    @Operation(summary = "Récupérer ses analytics détaillés")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<VendorAnalyticsDTO>> getMyAnalytics(
            @AuthenticationPrincipal Vendor currentVendor) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        VendorAnalyticsDTO analytics = vendorAnalyticsService.getVendorAnalytics(currentVendor.getId());
        return ResponseEntity.ok(ApiResponse.success(analytics, "Analytics récupérés"));
    }

    @GetMapping("/{vendorId}/analytics")
    @Operation(summary = "Récupérer les analytics détaillés d'un vendeur (Admin)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<VendorAnalyticsDTO>> getVendorAnalytics(@PathVariable Long vendorId) {
        
        VendorAnalyticsDTO analytics = vendorAnalyticsService.getVendorAnalytics(vendorId);
        return ResponseEntity.ok(ApiResponse.success(analytics, "Analytics récupérés"));
    }

    @GetMapping("/me/timeseries")
    @Operation(summary = "Récupérer les statistiques chronologiques avec filtre de période")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<VendorTimeSeriesStatsDTO>> getMyTimeSeriesStats(
            @AuthenticationPrincipal Vendor currentVendor,
            @RequestParam(defaultValue = "30d") String period) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        VendorTimeSeriesStatsDTO stats = vendorAnalyticsService.getVendorTimeSeriesStats(currentVendor.getId(), period);
        return ResponseEntity.ok(ApiResponse.success(stats, "Statistiques chronologiques récupérées"));
    }

    @GetMapping("/{vendorId}/timeseries")
    @Operation(summary = "Récupérer les statistiques chronologiques d'un vendeur (Admin)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<VendorTimeSeriesStatsDTO>> getVendorTimeSeriesStats(
            @PathVariable Long vendorId,
            @RequestParam(defaultValue = "30d") String period) {
        
        VendorTimeSeriesStatsDTO stats = vendorAnalyticsService.getVendorTimeSeriesStats(vendorId, period);
        return ResponseEntity.ok(ApiResponse.success(stats, "Statistiques chronologiques récupérées"));
    }

    @GetMapping("/me/products/performance")
    @Operation(summary = "Récupérer les produits les plus/moins performants")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<List<VendorProductPerformanceDTO>>> getMyProductPerformance(
            @AuthenticationPrincipal Vendor currentVendor,
            @RequestParam(defaultValue = "best") String type,
            @RequestParam(defaultValue = "10") int limit) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        List<VendorProductPerformanceDTO> products = vendorAnalyticsService.getVendorProductPerformance(
            currentVendor.getId(), type, limit);
        return ResponseEntity.ok(ApiResponse.success(products, "Performance produits récupérée"));
    }

    @GetMapping("/{vendorId}/products/performance")
    @Operation(summary = "Récupérer les produits les plus/moins performants (Admin)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<List<VendorProductPerformanceDTO>>> getVendorProductPerformance(
            @PathVariable Long vendorId,
            @RequestParam(defaultValue = "best") String type,
            @RequestParam(defaultValue = "10") int limit) {
        
        List<VendorProductPerformanceDTO> products = vendorAnalyticsService.getVendorProductPerformance(
            vendorId, type, limit);
        return ResponseEntity.ok(ApiResponse.success(products, "Performance produits récupérée"));
    }

    @GetMapping("/me/sales/by-category")
    @Operation(summary = "Récupérer les ventes par catégorie")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<List<VendorSalesByCategoryDTO>>> getMySalesByCategory(
            @AuthenticationPrincipal Vendor currentVendor) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        List<VendorSalesByCategoryDTO> salesByCategory = vendorAnalyticsService.getVendorSalesByCategory(currentVendor.getId());
        return ResponseEntity.ok(ApiResponse.success(salesByCategory, "Ventes par catégorie récupérées"));
    }

    @GetMapping("/{vendorId}/sales/by-category")
    @Operation(summary = "Récupérer les ventes par catégorie (Admin)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<List<VendorSalesByCategoryDTO>>> getVendorSalesByCategory(
            @PathVariable Long vendorId) {
        
        List<VendorSalesByCategoryDTO> salesByCategory = vendorAnalyticsService.getVendorSalesByCategory(vendorId);
        return ResponseEntity.ok(ApiResponse.success(salesByCategory, "Ventes par catégorie récupérées"));
    }

    private VendorStatsDTO buildVendorStats(Vendor vendor) {
        // Note: This is a simplified version. For a complete implementation,
        // we would need to inject ProductRepository and OrderRepository to get
        // actual counts for activeProductsCount and inStockProductsCount
        
        // Calculer le panier moyen
        BigDecimal averageOrderValue = BigDecimal.ZERO;
        if (vendor.getTotalSales() != null && vendor.getTotalSales() > 0) {
            averageOrderValue = vendor.getTotalRevenue()
                    .divide(BigDecimal.valueOf(vendor.getTotalSales()), 2, RoundingMode.HALF_UP);
        }

        // Calculer la commission totale gagnée
        BigDecimal totalCommissionEarned = BigDecimal.ZERO;
        if (vendor.getTotalRevenue() != null && vendor.getCommissionRate() != null) {
            totalCommissionEarned = vendor.getTotalRevenue()
                    .multiply(vendor.getCommissionRate())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        }

        // Déterminer le statut
        String status = vendor.getStatus() != null ? vendor.getStatus().name() : "PENDING";
        if (Boolean.FALSE.equals(vendor.getIsActive())) {
            status = "INACTIVE";
        }

        // Get actual product counts from service
        Integer activeProductsCount = (int) vendorService.getActiveProductsCount(vendor.getId());
        Integer inStockProductsCount = (int) vendorService.getInStockProductsCount(vendor.getId());
        Integer customerCount = (int) vendorService.getVendorCustomerCount(vendor.getId());

        return new VendorStatsDTO(
            vendor.getId(),
            vendor.getBusinessName(),
            vendor.getTotalRevenue() != null ? vendor.getTotalRevenue() : BigDecimal.ZERO,
            vendor.getTotalSales() != null ? vendor.getTotalSales() : 0,
            averageOrderValue,
            vendor.getCommissionRate() != null ? vendor.getCommissionRate() : BigDecimal.ZERO,
            totalCommissionEarned,
            activeProductsCount,
            inStockProductsCount,
            customerCount,
            status,
            vendor.getLastLogin(),
            vendor.getCreatedAt()
        );
    }
}
