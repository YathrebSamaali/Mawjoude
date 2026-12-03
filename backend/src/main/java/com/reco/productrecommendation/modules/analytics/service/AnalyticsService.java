package com.reco.productrecommendation.modules.analytics.service;

import com.reco.productrecommendation.common.enums.EventType;
import com.reco.productrecommendation.modules.analytics.dto.BestSellingProductDTO;
import com.reco.productrecommendation.modules.analytics.dto.DashboardStats;
import com.reco.productrecommendation.modules.event.repository.EventRepository;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.user.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * AnalyticsService - Agrégation read-only des indicateurs du dashboard admin.
 * Les données sont issues des modules user, product, order et event.
 */
@Service
@Transactional(readOnly = true)
public class AnalyticsService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final EventRepository eventRepository;

    public AnalyticsService(UserRepository userRepository,
                            ProductRepository productRepository,
                            OrderRepository orderRepository,
                            EventRepository eventRepository) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.eventRepository = eventRepository;
    }

    public DashboardStats getDashboardStats(int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, size);

        long totalUsers = userRepository.count();
        long totalProducts = productRepository.count();
        long totalOrders = orderRepository.count();
        BigDecimal revenue = orderRepository.sumAllTotals() == null
                ? BigDecimal.ZERO
                : orderRepository.sumAllTotals().setScale(2, RoundingMode.HALF_UP);

        long addToCartEvents = eventRepository.countByEventType(EventType.ADD_TO_CART);
        long purchaseEvents = eventRepository.countByEventType(EventType.PURCHASE);
        if (purchaseEvents == 0) {
            purchaseEvents = totalOrders;
        }

        BigDecimal conversionRate = calculateConversionRate(addToCartEvents, purchaseEvents);

        long bestSellingTotalItems = orderRepository.countTopSellingProducts();
        List<BestSellingProductDTO> bestSellingProducts = orderRepository
                .findTopSellingProducts(PageRequest.of(safePage, safeSize));

        return new DashboardStats(
                totalUsers,
                totalProducts,
                totalOrders,
                revenue,
                conversionRate,
                bestSellingProducts,
                safePage,
                safeSize,
                bestSellingTotalItems
        );
    }

    private BigDecimal calculateConversionRate(long addToCartEvents, long purchaseEvents) {
        if (addToCartEvents <= 0) {
            return BigDecimal.ZERO.setScale(4, RoundingMode.HALF_UP);
        }

        return BigDecimal.valueOf(purchaseEvents)
                .divide(BigDecimal.valueOf(addToCartEvents), 4, RoundingMode.HALF_UP);
    }
}
