package com.reco.productrecommendation.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@ConfigurationProperties(prefix = "shipping")
public class ShippingConfig {

    private BigDecimal freeThreshold;
    private BigDecimal deliveryFee;

    public BigDecimal getFreeThreshold() {
        return freeThreshold;
    }

    public void setFreeThreshold(BigDecimal freeThreshold) {
        this.freeThreshold = freeThreshold;
    }

    public BigDecimal getDeliveryFee() {
        return deliveryFee;
    }

    public void setDeliveryFee(BigDecimal deliveryFee) {
        this.deliveryFee = deliveryFee;
    }

    public BigDecimal calculateDeliveryFee(BigDecimal orderTotal) {
        if (orderTotal == null) {
            return deliveryFee;
        }
        return orderTotal.compareTo(freeThreshold) >= 0 ? BigDecimal.ZERO : deliveryFee;
    }
}
