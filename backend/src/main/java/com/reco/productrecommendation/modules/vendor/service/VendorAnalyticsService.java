package com.reco.productrecommendation.modules.vendor.service;

import com.reco.productrecommendation.modules.vendor.dto.VendorAnalyticsDTO;
import com.reco.productrecommendation.modules.vendor.dto.VendorTimeSeriesStatsDTO;
import com.reco.productrecommendation.modules.vendor.dto.VendorProductPerformanceDTO;
import com.reco.productrecommendation.modules.vendor.dto.VendorSalesByCategoryDTO;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import com.reco.productrecommendation.modules.vendor.repository.VendorRepositoryPort;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.review.repository.ReviewRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

/**
 * VendorAnalyticsService - Analytics service specific to vendor operations.
 * Provides vendor-specific statistics and performance metrics.
 */
@Service
@Transactional(readOnly = true)
public class VendorAnalyticsService {

    private final VendorRepositoryPort vendorRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final ReviewRepository reviewRepository;

    public VendorAnalyticsService(VendorRepositoryPort vendorRepository,
                                 ProductRepository productRepository,
                                 OrderRepository orderRepository,
                                 ReviewRepository reviewRepository) {
        this.vendorRepository = vendorRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.reviewRepository = reviewRepository;
    }

    public VendorAnalyticsDTO getVendorAnalytics(Long vendorId) {
        Vendor vendor = vendorRepository.findById(vendorId)
                .orElseThrow(() -> new IllegalArgumentException("Vendor not found with id: " + vendorId));

        // Get product statistics
        long totalProducts = productRepository.countByVendorId(vendorId);
        long activeProducts = productRepository.countByVendorIdAndIsAvailableTrue(vendorId);
        long inStockProducts = productRepository.countByVendorIdAndStockGreaterThan(vendorId, 0);

        // Get order statistics
        long totalOrders = orderRepository.countByVendorId(vendorId);
        BigDecimal totalRevenue = vendor.getTotalRevenue() != null ? vendor.getTotalRevenue() : BigDecimal.ZERO;
        int totalSales = vendor.getTotalSales() != null ? vendor.getTotalSales() : 0;

        // Calculate average order value
        BigDecimal averageOrderValue = BigDecimal.ZERO;
        if (totalSales > 0) {
            averageOrderValue = totalRevenue.divide(BigDecimal.valueOf(totalSales), 2, RoundingMode.HALF_UP);
        }

        // Get review statistics
        long totalReviews = reviewRepository.countByVendorId(vendorId);
        Double avgRating = reviewRepository.findAverageRatingByVendorId(vendorId);
        BigDecimal averageRating = avgRating != null ? BigDecimal.valueOf(avgRating) : BigDecimal.ZERO;

        // Calculate commission
        BigDecimal commissionRate = vendor.getCommissionRate() != null ? vendor.getCommissionRate() : BigDecimal.ZERO;
        BigDecimal totalCommission = BigDecimal.ZERO;
        if (totalRevenue.compareTo(BigDecimal.ZERO) > 0 && commissionRate.compareTo(BigDecimal.ZERO) > 0) {
            totalCommission = totalRevenue.multiply(commissionRate).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        }

        // Calculate account age in days
        long accountAgeDays = 0;
        if (vendor.getCreatedAt() != null) {
            accountAgeDays = ChronoUnit.DAYS.between(vendor.getCreatedAt(), LocalDateTime.now());
        }

        // Calculate days since last login
        long daysSinceLastLogin = 0;
        if (vendor.getLastLogin() != null) {
            daysSinceLastLogin = ChronoUnit.DAYS.between(vendor.getLastLogin(), LocalDateTime.now());
        }

        return new VendorAnalyticsDTO(
                vendorId,
                vendor.getBusinessName(),
                totalProducts,
                activeProducts,
                inStockProducts,
                totalOrders,
                totalRevenue,
                totalSales,
                averageOrderValue,
                totalReviews,
                averageRating,
                commissionRate,
                totalCommission,
                vendor.getStatus() != null && vendor.getStatus().toString().equals("APPROVED"),
                vendor.getIsActive(),
                accountAgeDays,
                daysSinceLastLogin,
                vendor.getCreatedAt(),
                vendor.getLastLogin()
        );
    }

    public VendorTimeSeriesStatsDTO getVendorTimeSeriesStats(Long vendorId, String period) {
        LocalDateTime startDate = calculateStartDate(period);

        // Get time-series data
        List<Object[]> revenueData = orderRepository.findVendorRevenueByDate(vendorId, startDate);
        Long totalProductsSold = orderRepository.findVendorProductsSoldSince(vendorId, startDate);
        Long uniqueCustomers = orderRepository.findVendorUniqueCustomersSince(vendorId, startDate);

        // Build data points
        List<VendorTimeSeriesStatsDTO.DataPoint> dataPoints = new ArrayList<>();
        BigDecimal totalRevenue = BigDecimal.ZERO;
        Integer totalOrders = 0;

        for (Object[] row : revenueData) {
            LocalDate date = (LocalDate) row[0];
            BigDecimal revenue = row[1] != null ? (BigDecimal) row[1] : BigDecimal.ZERO;
            Long orders = row[2] != null ? (Long) row[2] : 0L;

            totalRevenue = totalRevenue.add(revenue);
            totalOrders += orders.intValue();

            // Estimate visits (placeholder - would need actual visit tracking)
            Integer estimatedVisits = orders.intValue() * 10;

            dataPoints.add(new VendorTimeSeriesStatsDTO.DataPoint(
                date,
                revenue,
                orders.intValue(),
                0, // productsSold per day - would need separate query
                estimatedVisits
            ));
        }

        // Calculate conversion rate
        BigDecimal conversionRate = BigDecimal.ZERO;
        if (uniqueCustomers != null && uniqueCustomers > 0) {
            // Simple conversion: orders / unique customers
            // In real scenario, would be orders / visits
            conversionRate = BigDecimal.valueOf(totalOrders)
                .divide(BigDecimal.valueOf(uniqueCustomers), 2, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100));
        }

        return new VendorTimeSeriesStatsDTO(
            vendorId,
            period,
            dataPoints,
            totalRevenue,
            totalOrders,
            totalProductsSold != null ? totalProductsSold.intValue() : 0,
            conversionRate
        );
    }

    public List<VendorProductPerformanceDTO> getVendorProductPerformance(Long vendorId, String performanceType, int limit) {
        var products = performanceType.equals("worst")
            ? productRepository.findWorstSellingProductsByVendorId(vendorId, PageRequest.of(0, limit))
            : productRepository.findBestSellingProductsByVendorId(vendorId, PageRequest.of(0, limit));

        List<VendorProductPerformanceDTO> result = new ArrayList<>();
        for (var product : products) {
            // Get product details
            var productEntity = productRepository.findById(product.getProductId()).orElse(null);
            if (productEntity == null) continue;

            // Calculate performance level
            String performance;
            if (product.getTotalSold() >= 50) performance = "high";
            else if (product.getTotalSold() >= 10) performance = "medium";
            else performance = "low";

            result.add(new VendorProductPerformanceDTO(
                product.getProductId(),
                product.getProductName(),
                productEntity.getCategoryEntity() != null ? productEntity.getCategoryEntity().getName() : "Autres",
                product.getPrice(),
                productEntity.getStock(),
                product.getTotalSold().intValue(),
                product.getPrice().multiply(BigDecimal.valueOf(product.getTotalSold())),
                product.getTotalSold().intValue(), // Approximate order count
                performance
            ));
        }

        return result;
    }

    public List<VendorSalesByCategoryDTO> getVendorSalesByCategory(Long vendorId) {
        List<Object[]> salesData = productRepository.findSalesByCategoryForVendor(vendorId);
        BigDecimal totalRevenue = salesData.stream()
            .map(row -> row[2] != null ? (BigDecimal) row[2] : BigDecimal.ZERO)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<VendorSalesByCategoryDTO> result = new ArrayList<>();
        for (Object[] row : salesData) {
            String category = (String) row[0];
            Long productsSold = row[1] != null ? (Long) row[1] : 0L;
            BigDecimal revenue = row[2] != null ? (BigDecimal) row[2] : BigDecimal.ZERO;

            BigDecimal percentage = BigDecimal.ZERO;
            if (totalRevenue.compareTo(BigDecimal.ZERO) > 0) {
                percentage = revenue.divide(totalRevenue, 2, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100));
            }

            result.add(new VendorSalesByCategoryDTO(
                category != null ? category : "Autres",
                productsSold.intValue(),
                revenue,
                percentage
            ));
        }

        return result;
    }

    private LocalDateTime calculateStartDate(String period) {
        LocalDateTime now = LocalDateTime.now();
        return switch (period.toLowerCase()) {
            case "7d", "week" -> now.minusDays(7);
            case "30d", "month" -> now.minusDays(30);
            case "90d" -> now.minusDays(90);
            case "1y", "year" -> now.minusYears(1);
            default -> now.minusDays(30);
        };
    }
}