package com.reco.productrecommendation.modules.vendor.domain.event;

import com.reco.productrecommendation.common.enums.VendorStatus;
import java.time.LocalDateTime;

/**
 * Event: Vendor status changed
 * Notifies vendor when their status changes (approved, rejected, suspended)
 */
public class VendorStatusChangedEvent {
    private final Long vendorId;
    private final VendorStatus previousStatus;
    private final VendorStatus newStatus;
    private final String rejectionReason;
    private final LocalDateTime changedAt;

    public VendorStatusChangedEvent(Long vendorId, VendorStatus previousStatus, VendorStatus newStatus, 
                                   String rejectionReason, LocalDateTime changedAt) {
        this.vendorId = vendorId;
        this.previousStatus = previousStatus;
        this.newStatus = newStatus;
        this.rejectionReason = rejectionReason;
        this.changedAt = changedAt;
    }

    public Long getVendorId() { return vendorId; }
    public VendorStatus getPreviousStatus() { return previousStatus; }
    public VendorStatus getNewStatus() { return newStatus; }
    public String getRejectionReason() { return rejectionReason; }
    public LocalDateTime getChangedAt() { return changedAt; }
}
