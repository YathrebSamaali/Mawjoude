package com.reco.productrecommendation.modules.cart.services;

import org.junit.jupiter.api.Test;
import org.springframework.stereotype.Service;

import static org.junit.jupiter.api.Assertions.assertTrue;

class CartServiceBeanTest {

    @Test
    void cartServiceShouldBeAnnotatedAsService() {
        assertTrue(CartService.class.isAnnotationPresent(Service.class));
    }
}
