package com.reco.productrecommendation.modules.logistics.provider;

public interface DeliveryProvider {
    ShipmentResponse createShipment(CreateShipmentRequest request);
    void cancelShipment(String trackingNumber);
}