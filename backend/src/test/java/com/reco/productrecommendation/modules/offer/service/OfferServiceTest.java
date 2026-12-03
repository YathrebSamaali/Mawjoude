package com.reco.productrecommendation.modules.offer.service;

import com.reco.productrecommendation.modules.offer.dto.OfferDTO;
import com.reco.productrecommendation.modules.offer.entity.Offer;
import com.reco.productrecommendation.modules.offer.mapper.OfferMapper;
import com.reco.productrecommendation.modules.offer.repository.OfferRepository;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OfferServiceTest {

    @Mock
    private OfferRepository offerRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private OfferMapper offerMapper;

    @InjectMocks
    private OfferService offerService;

    @Test
    void getValidOffers_shouldExcludeOffersThatHaveNotStartedYet() {
        LocalDateTime reference = LocalDateTime.of(2026, 5, 25, 12, 0);
        Product product = new Product();
        product.setId(1L);

        Offer activeStartedOffer = new Offer(product, BigDecimal.TEN, reference.minusDays(1), reference.plusDays(1), true);
        Offer activeFutureOffer = new Offer(product, BigDecimal.TEN, reference.plusDays(1), reference.plusDays(2), true);

        OfferDTO startedDto = new OfferDTO(1L, BigDecimal.TEN, null, null, reference.minusDays(1), reference.plusDays(1), true);

        when(offerRepository.findByActiveTrueAndEndDateAfter(reference)).thenReturn(List.of(activeStartedOffer, activeFutureOffer));
        when(offerMapper.toDTO(activeStartedOffer)).thenReturn(startedDto);
        when(offerMapper.toDTO(activeFutureOffer)).thenReturn(new OfferDTO(1L, BigDecimal.TEN, null, null, reference.plusDays(1), reference.plusDays(2), true));

        List<OfferDTO> validOffers = offerService.getValidOffers(reference);

        assertThat(validOffers)
                .hasSize(1)
                .allSatisfy(dto -> assertThat(dto.getDiscountPercent()).isEqualByComparingTo("10.00"));
    }

    @Test
    void createOffer_shouldNotModifyProductEntity() {
        Product product = new Product();
        product.setId(1L);
        product.setPrice(new BigDecimal("100.00"));

        Offer savedOffer = new Offer();
        savedOffer.setProduct(product);
        savedOffer.setDiscountPercentage(10f);
        savedOffer.setStartDate(LocalDateTime.now().minusDays(1));
        savedOffer.setEndDate(LocalDateTime.now().plusDays(1));
        savedOffer.setActive(true);

        when(productRepository.findById(1L)).thenReturn(java.util.Optional.of(product));
        when(offerRepository.save(org.mockito.ArgumentMatchers.any(Offer.class))).thenReturn(savedOffer);
        when(offerMapper.toDTO(savedOffer)).thenReturn(new OfferDTO(1L, new BigDecimal("10.00"), null, null, savedOffer.getStartDate(), savedOffer.getEndDate(), true));

        offerService.createOffer(1L, null, 10f, LocalDateTime.now().minusDays(1), LocalDateTime.now().plusDays(1), "Promo test");

        // OfferService should NOT modify Product entity anymore
        // Price calculation is now done by PriceCalculationService
        verify(productRepository, org.mockito.Mockito.never()).save(product);
    }

    @Test
    void updateOffer_shouldPersistActiveStatusWhenDeactivated() {
        Product product = new Product();
        product.setId(1L);
        product.setPrice(new BigDecimal("100.00"));

        Offer existingOffer = new Offer();
        existingOffer.setId(1L);
        existingOffer.setProduct(product);
        existingOffer.setDiscountPercentage(10f);
        existingOffer.setStartDate(LocalDateTime.now().minusDays(1));
        existingOffer.setEndDate(LocalDateTime.now().plusDays(1));
        existingOffer.setActive(true);

        OfferDTO updateDto = new OfferDTO(
                1L,
                1L,
                new BigDecimal("20.00"),
                null,
                "Promo updated",
                LocalDateTime.now().minusDays(1),
                LocalDateTime.now().plusDays(1),
                false
        );

        when(offerRepository.findById(1L)).thenReturn(java.util.Optional.of(existingOffer));
        when(offerRepository.save(existingOffer)).thenReturn(existingOffer);
        when(offerMapper.toDTO(existingOffer)).thenReturn(updateDto);

        offerService.updateOffer(1L, updateDto);

        assertThat(existingOffer.isActive()).isFalse();
        // OfferService should NOT modify Product entity anymore
        verify(productRepository, org.mockito.Mockito.never()).save(product);
    }
}
