package com.reco.productrecommendation.modules.cart.mapper;

import com.reco.productrecommendation.modules.cart.dto.CartItemDTO;
import com.reco.productrecommendation.modules.cart.entity.CartItem;
import org.springframework.stereotype.Component;

/**
 * Mapper pour convertir entre CartItem Entity et CartItemDTO
 * Respecte l'architecture propre : Controller → DTO → Mapper → Service → Entity → Repository
 */
@Component
public class CartItemMapper {

    /**
     * Convertit une Entity CartItem en DTO CartItemDTO
     * @param cartItem Entity CartItem
     * @return CartItemDTO
     */
    public CartItemDTO toDTO(CartItem cartItem) {
        if (cartItem == null) {
            return null;
        }

        var product = cartItem.getProduct();

        return new CartItemDTO(
                cartItem.getId(),
                product != null ? product.getId() : null,
                product != null ? product.getName() : null,
                cartItem.getUnitPrice(),
                cartItem.getPromotionPrice(),
                cartItem.getQuantity(),
                cartItem.getTotalPrice(),
                cartItem.getAddedAt(),
                cartItem.getUpdatedAt()
        );
    }

    /**
     * Convertit un DTO CartItemDTO en Entity CartItem
     * Note: N'inclut pas l'entité Product pour éviter les dépendances circulaires
     * Le service se chargera de charger le Product
     * @param dto CartItemDTO
     * @return CartItem Entity
     */
    public CartItem toEntity(CartItemDTO dto) {
        if (dto == null) {
            return null;
        }

        CartItem cartItem = new CartItem();
        cartItem.setQuantity(dto.quantity());

        return cartItem;
    }

}
