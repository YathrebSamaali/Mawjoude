package com.reco.productrecommendation.modules.vendor.domain.event;

import java.time.LocalDateTime;

/**
 * Event: Vendor registered
 * Notifies admin when a new vendor registers
 */
public class VendorRegisteredEvent {
    private final Long vendorId;
    private final String businessName;
    private final String email;
    private final LocalDateTime registeredAt;

    public VendorRegisteredEvent(Long vendorId, String businessName, String email, LocalDateTime registeredAt) {
        this.vendorId = vendorId;
        this.businessName = businessName;
        this.email = email;
        this.registeredAt = registeredAt;
    }

    public Long getVendorId() { return vendorId; }
    public String getBusinessName() { return businessName; }
    public String getEmail() { return email; }
    public LocalDateTime getRegisteredAt() { return registeredAt; }
}
