package com.reco.productrecommendation.modules.pricing.service;

import com.reco.productrecommendation.exceptions.ResourceNotFoundException;
import com.reco.productrecommendation.modules.offer.dto.OfferDTO;
import com.reco.productrecommendation.modules.offer.entity.Offer;
import com.reco.productrecommendation.modules.offer.repository.OfferRepository;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class PriceCalculationService {

    private final ProductRepository productRepository;
    private final OfferRepository offerRepository;

    public PriceCalculationService(ProductRepository productRepository, OfferRepository offerRepository) {
        this.productRepository = productRepository;
        this.offerRepository = offerRepository;
    }

    public BigDecimal calculateProductPrice(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé avec l'ID: " + productId));
        
        return calculateProductPrice(product);
    }

    public BigDecimal calculateProductPrice(Product product) {
        if (product == null || product.getPrice() == null) {
            return BigDecimal.ZERO;
        }

        LocalDateTime now = LocalDateTime.now();
        List<Offer> activeOffers = offerRepository.findActiveOffersForProduct(product.getId(), now);
        
        if (activeOffers.isEmpty()) {
            return product.getPrice();
        }

        Offer offer = activeOffers.get(0);
        if (!offer.isValid()) {
            return product.getPrice();
        }

        return offer.calculateDiscountedPrice(product.getPrice());
    }

    public BigDecimal calculateOrderTotal(List<OrderItemPrice> items, String couponCode, BigDecimal orderAmount) {
        BigDecimal itemsTotal = items.stream()
                .map(item -> calculateProductPrice(item.getProductId()).multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (couponCode != null && !couponCode.trim().isEmpty()) {
            // Coupon discount will be applied separately by CouponService
            // This method calculates the base total before coupon
            return itemsTotal;
        }

        return itemsTotal;
    }

    public boolean hasActiveOffer(Long productId) {
        LocalDateTime now = LocalDateTime.now();
        List<Offer> activeOffers = offerRepository.findActiveOffersForProduct(productId, now);
        return !activeOffers.isEmpty() && activeOffers.get(0).isValid();
    }

    public OfferDTO getActiveOfferForProduct(Long productId) {
        LocalDateTime now = LocalDateTime.now();
        List<Offer> activeOffers = offerRepository.findActiveOffersForProduct(productId, now);
        
        if (activeOffers.isEmpty()) {
            return null;
        }

        Offer offer = activeOffers.get(0);
        if (!offer.isValid()) {
            return null;
        }

        return new OfferDTO(
                offer.getId(),
                productId,
                offer.getDiscountPercent(),
                offer.getDiscountAmount(),
                offer.getDescription(),
                offer.getStartDate(),
                offer.getEndDate(),
                offer.isActive()
        );
    }

    public static class OrderItemPrice {
        private final Long productId;
        private final Integer quantity;

        public OrderItemPrice(Long productId, Integer quantity) {
            this.productId = productId;
            this.quantity = quantity;
        }

        public Long getProductId() {
            return productId;
        }

        public Integer getQuantity() {
            return quantity;
        }
    }
}
