package com.reco.productrecommendation.modules.cart.mapper;

import com.reco.productrecommendation.modules.cart.dto.CartDTO;
import com.reco.productrecommendation.modules.cart.dto.CartItemDTO;
import com.reco.productrecommendation.modules.cart.entity.CartItem;
import com.reco.productrecommendation.modules.user.entity.User;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Mapper pour convertir entre collection d'articles et CartDTO complet
 */
@Component
public class CartMapper {

    private final CartItemMapper cartItemMapper;

    public CartMapper(CartItemMapper cartItemMapper) {
        this.cartItemMapper = cartItemMapper;
    }

    /**
     * Convertit une liste d'articles et le total en CartDTO
     */
    public CartDTO toDTO(User user, List<CartItem> cartItems, BigDecimal total) {
        if (user == null) {
            return null;
        }

        List<CartItemDTO> itemDTOs = cartItems.stream()
                .map(cartItemMapper::toDTO)
                .collect(Collectors.toList());

        return new CartDTO(
            user.getId(),
            itemDTOs,
            total != null ? total : BigDecimal.ZERO,
            itemDTOs.size()
        );
    }
}
