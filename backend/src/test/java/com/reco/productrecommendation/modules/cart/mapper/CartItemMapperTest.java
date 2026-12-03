package com.reco.productrecommendation.modules.cart.mapper;

import com.reco.productrecommendation.modules.cart.dto.CartItemDTO;
import com.reco.productrecommendation.modules.cart.entity.CartItem;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.user.entity.User;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

class CartItemMapperTest {

    private final CartItemMapper mapper = new CartItemMapper();

    @Test
    void toDTO_shouldPopulateProductFieldsAndTotals() {
        User user = new User();
        user.setId(1L);

        Product product = new Product();
        product.setId(10L);
        product.setName("Phone");
        product.setPrice(new BigDecimal("49.90"));

        CartItem cartItem = new CartItem(user, product, 2, new BigDecimal("49.90"), null);
        cartItem.setId(99L);
        LocalDateTime addedAt = LocalDateTime.of(2026, 5, 25, 10, 0);
        LocalDateTime updatedAt = LocalDateTime.of(2026, 5, 25, 10, 5);
        cartItem.setQuantity(2);

        CartItemDTO dto = mapper.toDTO(cartItem);

        assertThat(dto).isNotNull();
        assertThat(dto.id()).isEqualTo(99L);
        assertThat(dto.productId()).isEqualTo(10L);
        assertThat(dto.productName()).isEqualTo("Phone");
        assertThat(dto.unitPrice()).isEqualByComparingTo("49.90");
        assertThat(dto.quantity()).isEqualTo(2);
        assertThat(dto.totalPrice()).isEqualByComparingTo("99.80");
    }
}
