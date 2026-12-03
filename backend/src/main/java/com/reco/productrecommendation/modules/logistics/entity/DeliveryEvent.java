package com.reco.productrecommendation.modules.logistics.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "delivery_events", uniqueConstraints = @UniqueConstraint(columnNames = {"delivery_id", "event_key"}))
public class DeliveryEvent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "delivery_id", nullable = false)
    private Delivery delivery;

    @Column(name = "external_status", nullable = false, length = 100)
    private String externalStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "internal_status", nullable = false, length = 30)
    private DeliveryStatus internalStatus;

    @Column(name = "event_key", nullable = false, length = 255)
    private String eventKey;

    @Column(name = "payload_reference", nullable = false, length = 128)
    private String payloadReference;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() { createdAt = LocalDateTime.now(); }

    public Long getId() { return id; }
    public Delivery getDelivery() { return delivery; }
    public void setDelivery(Delivery delivery) { this.delivery = delivery; }
    public String getExternalStatus() { return externalStatus; }
    public void setExternalStatus(String externalStatus) { this.externalStatus = externalStatus; }
    public DeliveryStatus getInternalStatus() { return internalStatus; }
    public void setInternalStatus(DeliveryStatus internalStatus) { this.internalStatus = internalStatus; }
    public String getEventKey() { return eventKey; }
    public void setEventKey(String eventKey) { this.eventKey = eventKey; }
    public String getPayloadReference() { return payloadReference; }
    public void setPayloadReference(String payloadReference) { this.payloadReference = payloadReference; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}