package com.reco.productrecommendation.modules.wishlist.mapper;

import com.reco.productrecommendation.modules.pricing.service.PriceCalculationService;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistProductDTO;
import com.reco.productrecommendation.modules.wishlist.entity.Wishlist;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Mapper pour convertir entre Wishlist Entity et WishlistDTO
 * Respecte l'architecture propre : Controller → DTO → Mapper → Service → Entity → Repository
 */
@Component
public class WishlistMapper {

    private final PriceCalculationService priceCalculationService;

    public WishlistMapper(PriceCalculationService priceCalculationService) {
        this.priceCalculationService = priceCalculationService;
    }

    /**
     * Convertit une Entity Wishlist en DTO WishlistDTO
     * @param wishlist Entity Wishlist
     * @return WishlistDTO
     */
    public WishlistDTO toDTO(Wishlist wishlist) {
        if (wishlist == null) {
            return null;
        }

        return new WishlistDTO(
            wishlist.getId(),
            wishlist.getUser() != null ? wishlist.getUser().getId() : null,
            wishlist.getProduct() != null ? wishlist.getProduct().getId() : null,
            wishlist.getCreatedAt()
        );
    }

    /**
     * Convertit une Entity Wishlist en DTO WishlistProductDTO avec détails du produit
     * @param wishlist Entity Wishlist
     * @return WishlistProductDTO
     */
    public WishlistProductDTO toProductDTO(Wishlist wishlist) {
        if (wishlist == null) {
            return null;
        }

        var productEntity = wishlist.getProduct();
        WishlistProductDTO.ProductDetails productDetails = null;

        if (productEntity != null) {
            BigDecimal calculatedPrice = priceCalculationService.calculateProductPrice(productEntity);

            productDetails = new WishlistProductDTO.ProductDetails(
                productEntity.getId(),
                productEntity.getName(),
                productEntity.getBrand(),
                productEntity.getPrice(),
                calculatedPrice,
                productEntity.getThumbnailUrl(),
                productEntity.getShortDescription(),
                productEntity.getStock(),
                productEntity.getIsAvailable(),
                productEntity.getRatingAvg(),
                productEntity.getRatingCount(),
                productEntity.getCategory(),
                productEntity.getSlug(),
                productEntity.getSku(),
                productEntity.getBadge(),
                productEntity.getBadgeColor()
            );
        }

        return new WishlistProductDTO(
            wishlist.getId(),
            wishlist.getUser() != null ? wishlist.getUser().getId() : null,
            productDetails,
            wishlist.getCreatedAt()
        );
    }

    /**
     * Convertit un DTO WishlistDTO en Entity Wishlist
     * Note: N'inclut pas les entités User et Product pour éviter les dépendances circulaires
     * Le service se chargera de les configurer
     * @param dto WishlistDTO
     * @return Wishlist Entity
     */
    public Wishlist toEntity(WishlistDTO dto) {
        if (dto == null) {
            return null;
        }

        Wishlist wishlist = new Wishlist();
        wishlist.setId(dto.id());

        return wishlist;
    }

}
