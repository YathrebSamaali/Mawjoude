package com.reco.productrecommendation.modules.product.service;

import com.reco.productrecommendation.modules.offer.entity.Offer;
import com.reco.productrecommendation.modules.offer.repository.OfferRepository;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.product.dto.ProductBadgeDTO;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.enums.BadgeType;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductBadgeServiceTest {

    @Mock
    private OfferRepository offerRepository;

    @Mock
    private OrderRepository orderRepository;

    @Test
    void calculatesNewPromotionAndLimitedStockBadgesWithoutMarkingZeroStockLimited() {
        ProductBadgeService service = new ProductBadgeService(offerRepository, orderRepository);
        Product product = new Product();
        product.setId(4L);
        product.setPrice(new BigDecimal("100.00"));
        product.setStock(3);
        product.setReservedStock(0);
        product.setCreatedAt(LocalDateTime.now().minusDays(1));

        Offer offer = new Offer(product, new BigDecimal("20"), LocalDateTime.now().minusHours(1), LocalDateTime.now().plusDays(1), true);
        when(offerRepository.findActiveOffersForProduct(eq(4L), org.mockito.ArgumentMatchers.any()))
                .thenReturn(List.of(offer));
        when(orderRepository.findProductUnitsSoldSince(eq(4L), org.mockito.ArgumentMatchers.any()))
            .thenReturn(10L);

        List<ProductBadgeDTO> badges = service.getActiveBadges(product);

        assertEquals(List.of(BadgeType.PROMOTION, BadgeType.NOUVEAU, BadgeType.MEILLEURE_VENTE, BadgeType.EDITION_LIMITEE),
                badges.stream().map(ProductBadgeDTO::type).toList());
        assertEquals("-20%", badges.get(0).label());

        product.setStock(0);
        assertEquals(3, service.getActiveBadges(product).size());
    }

    @Test
    void removesNewBadgeAfterConfiguredTenDayWindow() {
        ProductBadgeService service = new ProductBadgeService(offerRepository, orderRepository);
        Product product = new Product();
        product.setId(5L);
        product.setStock(20);
        product.setReservedStock(0);
        product.setCreatedAt(LocalDateTime.now().minusDays(11));
        when(offerRepository.findActiveOffersForProduct(eq(5L), org.mockito.ArgumentMatchers.any()))
                .thenReturn(List.of());

        assertEquals(List.of(), service.getActiveBadges(product));
    }
}