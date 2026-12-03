package com.reco.productrecommendation.modules.product.service;

import com.reco.productrecommendation.modules.offer.entity.Offer;
import com.reco.productrecommendation.modules.offer.repository.OfferRepository;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.product.dto.ProductBadgeDTO;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.enums.BadgeType;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class ProductBadgeService {

    private final OfferRepository offerRepository;

    @Value("${product.badges.new-duration-days:10}")
    private long newDurationDays = 10;

    @Value("${product.badges.limited-stock-threshold:5}")
    private int limitedStockThreshold = 5;

    @Value("${product.badges.popularity-threshold:70}")
    private float popularityThreshold = 70;

    @Value("${product.badges.best-seller-min-units:10}")
    private long bestSellerMinimumUnits = 10;

    @Value("${product.badges.best-seller-window-days:30}")
    private long bestSellerWindowDays = 30;

    public ProductBadgeService(OfferRepository offerRepository) {
        this(offerRepository, null);
    }

    @Autowired
    public ProductBadgeService(OfferRepository offerRepository, OrderRepository orderRepository) {
        this.offerRepository = offerRepository;
        this.orderRepository = orderRepository;
    }

    private final OrderRepository orderRepository;

    public List<ProductBadgeDTO> getActiveBadges(Product product) {
        if (product == null) {
            return List.of();
        }

        LocalDateTime now = LocalDateTime.now();
        List<ProductBadgeDTO> badges = new ArrayList<>();
        addPromotionBadge(product, now, badges);

        if (product.getCreatedAt() != null && now.isBefore(product.getCreatedAt().plusDays(newDurationDays))) {
            add(badges, BadgeType.NOUVEAU, BadgeType.NOUVEAU.getDisplayName());
        }

        if (isBestSeller(product, now)) {
            add(badges, BadgeType.MEILLEURE_VENTE, BadgeType.MEILLEURE_VENTE.getDisplayName());
        }

        if (product.getPopularityScore() != null && product.getPopularityScore() >= popularityThreshold) {
            add(badges, BadgeType.POPULAIRE, BadgeType.POPULAIRE.getDisplayName());
        }

        Integer stock = product.getStock();
        Integer reservedStock = product.getReservedStock();
        Integer availableStock = stock == null ? 0 : stock - (reservedStock == null ? 0 : reservedStock);
        if (availableStock != null && availableStock > 0 && availableStock <= limitedStockThreshold) {
            add(badges, BadgeType.EDITION_LIMITEE, BadgeType.EDITION_LIMITEE.getDisplayName());
        }

        return badges;
    }

    private boolean isBestSeller(Product product, LocalDateTime now) {
        if (orderRepository == null || product.getId() == null) {
            return false;
        }
        Long unitsSold = orderRepository.findProductUnitsSoldSince(
                product.getId(), now.minusDays(bestSellerWindowDays));
        return unitsSold != null && unitsSold >= bestSellerMinimumUnits;
    }

    private void addPromotionBadge(Product product, LocalDateTime now, List<ProductBadgeDTO> badges) {
        if (product.getId() == null || product.getPrice() == null) {
            return;
        }

        List<Offer> offers = offerRepository.findActiveOffersForProduct(product.getId(), now);
        if (offers.isEmpty()) {
            return;
        }

        Offer offer = offers.get(0);
        if (!offer.isActive() || offer.getStartDate() == null || offer.getEndDate() == null
                || now.isBefore(offer.getStartDate()) || now.isAfter(offer.getEndDate())) {
            return;
        }

        BigDecimal percentage = offer.getDiscountPercent();
        if ((percentage == null || percentage.signum() <= 0) && offer.getDiscountAmount() != null) {
            percentage = offer.getDiscountAmount()
                    .multiply(BigDecimal.valueOf(100))
                    .divide(product.getPrice(), 0, RoundingMode.HALF_UP);
        }
        if (percentage != null && percentage.signum() > 0) {
            add(badges, BadgeType.PROMOTION, "-" + percentage.stripTrailingZeros().toPlainString() + "%");
        }
    }

    private void add(List<ProductBadgeDTO> badges, BadgeType type, String label) {
        if (badges.stream().noneMatch(badge -> badge.type() == type)) {
            badges.add(new ProductBadgeDTO(type, label, type.getColorHex()));
        }
    }
}