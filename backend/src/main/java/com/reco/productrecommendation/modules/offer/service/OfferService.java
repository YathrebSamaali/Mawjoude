package com.reco.productrecommendation.modules.offer.service;

import com.reco.productrecommendation.exceptions.BadRequestException;
import com.reco.productrecommendation.exceptions.ResourceNotFoundException;
import com.reco.productrecommendation.modules.offer.dto.OfferDTO;
import com.reco.productrecommendation.modules.offer.entity.Offer;
import com.reco.productrecommendation.modules.offer.mapper.OfferMapper;
import com.reco.productrecommendation.modules.offer.repository.OfferRepository;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class OfferService {

    private final OfferRepository offerRepository;
    private final ProductRepository productRepository;
    private final OfferMapper offerMapper;

    public OfferService(OfferRepository offerRepository, ProductRepository productRepository, OfferMapper offerMapper) {
        this.offerRepository = offerRepository;
        this.productRepository = productRepository;
        this.offerMapper = offerMapper;
    }

    public OfferDTO createOffer(Long productId, BigDecimal discountAmount, Float discountPercentage,
                               LocalDateTime startDate, LocalDateTime endDate, String description) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé avec l'ID: " + productId));

        validateOfferInput(discountAmount, discountPercentage, startDate, endDate);

        Offer offer = new Offer();
        offer.setProduct(product);
        offer.setDiscountAmount(discountAmount);
        offer.setDiscountPercentage(discountPercentage);
        offer.setStartDate(startDate);
        offer.setEndDate(endDate);
        offer.setDescription(description);
        offer.setActive(true);

        Offer savedOffer = offerRepository.save(offer);
        return offerMapper.toDTO(savedOffer);
    }

    @Transactional(readOnly = true)
    public OfferDTO getOfferById(Long id) {
        Offer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offre non trouvée avec l'ID: " + id));
        return offerMapper.toDTO(offer);
    }

    @Transactional(readOnly = true)
    public List<OfferDTO> getActiveOffersForProduct(Long productId) {
        LocalDateTime now = LocalDateTime.now();
        return offerRepository.findActiveOffersForProduct(productId, now).stream()
                .map(offerMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OfferDTO> getOffersByProduct(Long productId) {
        return offerRepository.findByProduct_Id(productId).stream()
                .map(offerMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OfferDTO> getActiveOffers() {
        return offerRepository.findByActive(true).stream()
                .map(offerMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OfferDTO> getValidOffers(LocalDateTime date) {
        return offerRepository.findByActiveTrueAndEndDateAfter(date).stream()
                .filter(offer -> offer.getStartDate() != null && !offer.getStartDate().isAfter(date))
                .filter(offer -> offer.getEndDate() != null && !offer.getEndDate().isBefore(date))
                .map(offerMapper::toDTO)
                .toList();
    }

    public OfferDTO updateOffer(Long id, OfferDTO offerDTO) {
        Offer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offre non trouvée avec l'ID: " + id));

        offer.setDiscountAmount(offerDTO.getDiscountAmount());
        offer.setDiscountPercent(offerDTO.getDiscountPercent());
        offer.setStartDate(offerDTO.getStartDate());
        offer.setEndDate(offerDTO.getEndDate());
        offer.setDescription(offerDTO.getDescription());
        offer.setActive(offerDTO.isActive());

        Offer savedOffer = offerRepository.save(offer);
        return offerMapper.toDTO(savedOffer);
    }

    public OfferDTO deactivateOffer(Long id) {
        Offer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offre non trouvée avec l'ID: " + id));

        offer.setActive(false);
        Offer savedOffer = offerRepository.save(offer);
        return offerMapper.toDTO(savedOffer);
    }

    public OfferDTO activateOffer(Long id) {
        Offer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offre non trouvée avec l'ID: " + id));

        offer.setActive(true);
        Offer savedOffer = offerRepository.save(offer);
        return offerMapper.toDTO(savedOffer);
    }

    public void deleteOffer(Long id) {
        Offer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offre non trouvée avec l'ID: " + id));
        offerRepository.delete(offer);
    }

    @Transactional(readOnly = true)
    public long getActiveOfferCount() {
        return offerRepository.countActiveOffers();
    }

    private void validateOfferInput(BigDecimal discountAmount, Float discountPercentage,
                                    LocalDateTime startDate, LocalDateTime endDate) {
        if (startDate == null || endDate == null) {
            throw new BadRequestException("Les dates de début et de fin sont obligatoires");
        }
        if (startDate.isAfter(endDate)) {
            throw new BadRequestException("La date de début doit être antérieure à la date de fin");
        }
        if (discountAmount == null && discountPercentage == null) {
            throw new BadRequestException("Une offre doit contenir un montant ou un pourcentage de réduction");
        }
        if (discountAmount != null && discountAmount.signum() <= 0) {
            throw new BadRequestException("Le montant de réduction doit être supérieur à 0");
        }
        if (discountPercentage != null && (discountPercentage <= 0 || discountPercentage > 100)) {
            throw new BadRequestException("Le pourcentage de réduction doit être compris entre 0 et 100");
        }
    }
}
