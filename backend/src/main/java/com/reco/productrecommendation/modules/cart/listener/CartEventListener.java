package com.reco.productrecommendation.modules.cart.listener;

import com.reco.productrecommendation.common.enums.EventType;
import com.reco.productrecommendation.modules.cart.domain.event.CartClearedEvent;
import com.reco.productrecommendation.modules.cart.domain.event.ProductAddedToCartEvent;
import com.reco.productrecommendation.modules.cart.domain.event.ProductRemovedFromCartEvent;
import com.reco.productrecommendation.modules.event.dto.EventRequestDTO;
import com.reco.productrecommendation.modules.event.service.EventService;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.math.BigDecimal;

@Component
public class CartEventListener {

    private final EventService eventService;

    public CartEventListener(EventService eventService) {
        this.eventService = eventService;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onProductAddedToCart(ProductAddedToCartEvent event) {
        eventService.trackEvent(new EventRequestDTO(
                event.getUserId(),
                event.getProductId(),
                EventType.ADD_TO_CART,
                null,
                null,
                null,
                "server",
                "cart",
                "quantity=" + event.getQuantity() + ";unitPrice=" + event.getUnitPrice()
        ));
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onProductRemovedFromCart(ProductRemovedFromCartEvent event) {
        eventService.trackEvent(new EventRequestDTO(
                event.getUserId(),
                event.getProductId(),
                EventType.REMOVE_FROM_CART,
                null,
                null,
                null,
                "server",
                "cart",
                "productName=" + event.getProductName()
        ));
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onCartCleared(CartClearedEvent event) {
        eventService.trackEvent(new EventRequestDTO(
                event.getUserId(),
                null,
                EventType.CLEAR_CART,
                null,
                null,
                null,
                "server",
                "cart",
                "itemCount=" + event.getItemCount() + ";cartTotal=" + safeTotal(event.getCartTotal())
        ));
    }

    private String safeTotal(BigDecimal total) {
        return total != null ? total.toPlainString() : BigDecimal.ZERO.toPlainString();
    }
}
