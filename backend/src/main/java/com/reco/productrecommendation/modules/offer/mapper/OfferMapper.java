package com.reco.productrecommendation.modules.offer.mapper;

import com.reco.productrecommendation.modules.offer.dto.OfferDTO;
import com.reco.productrecommendation.modules.offer.dto.OfferResponseDTO;
import com.reco.productrecommendation.modules.offer.entity.Offer;
import org.springframework.stereotype.Component;

/**
 * Mapper pour convertir entre Offer Entity et les DTOs du module offer.
 */
@Component
public class OfferMapper {

    public OfferDTO toDTO(Offer offer) {
        if (offer == null) {
            return null;
        }

        return new OfferDTO(
            offer.getId(),
            offer.getProduct() != null ? offer.getProduct().getId() : null,
            offer.getDiscountPercent(),
            offer.getDiscountAmount(),
            offer.getDescription(),
            offer.getStartDate(),
            offer.getEndDate(),
            offer.isActive()
        );
    }

    public OfferResponseDTO toResponseDTO(Offer offer) {
        if (offer == null) {
            return null;
        }

        return new OfferResponseDTO(
            offer.getId(),
            offer.getProduct() != null ? offer.getProduct().getId() : null,
            offer.getDiscountPercent(),
            offer.getDiscountAmount(),
            offer.getDescription(),
            offer.getStartDate(),
            offer.getEndDate(),
            offer.isActive()
        );
    }

    public Offer toEntity(OfferDTO dto) {
        if (dto == null) {
            return null;
        }

        Offer offer = new Offer();
        offer.setDiscountPercent(dto.getDiscountPercent());
        offer.setDiscountAmount(dto.getDiscountAmount());
        offer.setDescription(dto.getDescription());
        offer.setStartDate(dto.getStartDate());
        offer.setEndDate(dto.getEndDate());
        offer.setActive(dto.isActive());

        return offer;
    }
}
