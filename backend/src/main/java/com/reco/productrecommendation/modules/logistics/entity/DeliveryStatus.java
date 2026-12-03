package com.reco.productrecommendation.modules.logistics.entity;

public enum DeliveryStatus {
    CREATED,
    WAITING_FOR_PICKUP,
    PICKED_UP,
    IN_TRANSIT,
    OUT_FOR_DELIVERY,
    DELIVERED,
    FAILED,
    RETURNED,
    CANCELLED
}