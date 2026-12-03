package com.reco.productrecommendation.modules.logistics.provider;

import org.springframework.stereotype.Component;

@Component
public class ReferenceDeliveryProvider implements DeliveryProvider {
    @Override
    public ShipmentResponse createShipment(CreateShipmentRequest request) {
        return new ShipmentResponse("MWJ-" + request.orderId() + "-" + System.currentTimeMillis(), "CREATED");
    }

    @Override
    public void cancelShipment(String trackingNumber) {
        // Reference provider has no external shipment to cancel.
    }
}