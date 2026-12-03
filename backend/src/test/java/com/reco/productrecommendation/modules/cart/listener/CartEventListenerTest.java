package com.reco.productrecommendation.modules.cart.listener;

import com.reco.productrecommendation.common.enums.EventType;
import com.reco.productrecommendation.modules.cart.domain.event.CartClearedEvent;
import com.reco.productrecommendation.modules.cart.domain.event.ProductAddedToCartEvent;
import com.reco.productrecommendation.modules.cart.domain.event.ProductRemovedFromCartEvent;
import com.reco.productrecommendation.modules.event.dto.EventRequestDTO;
import com.reco.productrecommendation.modules.event.service.EventService;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

class CartEventListenerTest {

    @Test
    void shouldTrackCartLifecycleEvents() {
        EventService eventService = mock(EventService.class);
        CartEventListener listener = new CartEventListener(eventService);

        LocalDateTime now = LocalDateTime.of(2026, 5, 25, 12, 0);

        listener.onProductAddedToCart(new ProductAddedToCartEvent(
                1L,
                10L,
                20L,
                "Phone",
                2,
                new BigDecimal("49.90"),
                now
        ));

        listener.onProductRemovedFromCart(new ProductRemovedFromCartEvent(
                10L,
                20L,
                "Phone",
                now
        ));

        listener.onCartCleared(new CartClearedEvent(
                10L,
                2,
                new BigDecimal("99.80"),
                now
        ));

        ArgumentCaptor<EventRequestDTO> captor = ArgumentCaptor.forClass(EventRequestDTO.class);
        verify(eventService, times(3)).trackEvent(captor.capture());

        assertThat(captor.getAllValues()).hasSize(3);
        assertThat(captor.getAllValues().get(0).eventType()).isEqualTo(EventType.ADD_TO_CART);
        assertThat(captor.getAllValues().get(0).userId()).isEqualTo(10L);
        assertThat(captor.getAllValues().get(0).productId()).isEqualTo(20L);
        assertThat(captor.getAllValues().get(1).eventType()).isEqualTo(EventType.REMOVE_FROM_CART);
        assertThat(captor.getAllValues().get(2).eventType()).isEqualTo(EventType.CLEAR_CART);
    }
}
