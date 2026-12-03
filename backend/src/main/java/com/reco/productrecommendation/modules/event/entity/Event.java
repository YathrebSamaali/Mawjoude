package com.reco.productrecommendation.modules.event.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.reco.productrecommendation.common.enums.EventType;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.user.entity.User;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "user_events", indexes = {
        @Index(name = "idx_event_user_type_created", columnList = "user_id, event_type, created_at"),
        @Index(name = "idx_event_product_type_created", columnList = "product_id, event_type, created_at"),
        @Index(name = "idx_event_session_created", columnList = "session_id, created_at"),
        @Index(name = "idx_event_created_at", columnList = "created_at DESC")
})
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id")
    @JsonIgnore
    private Product product;

    @Enumerated(EnumType.STRING)
    @Column(name = "event_type", nullable = false, length = 50)
    private EventType eventType;

    @Column(name = "session_id", length = 255)
    private String sessionId;

    @Column(name = "search_query", columnDefinition = "TEXT")
    private String query;

    @Column(name = "dwell_time")
    private Integer dwellTime;

    @Column(name = "device_type", length = 50)
    private String deviceType;

    @Column(name = "source", length = 100)
    private String source;

    @Column(columnDefinition = "TEXT")
    private String metadata;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Event() {}

    public Event(User user, Product product, EventType eventType) {
        this.user = user;
        this.product = product;
        this.eventType = eventType;
    }

    public Event(String sessionId, Product product, EventType eventType) {
        this.sessionId = sessionId;
        this.product = product;
        this.eventType = eventType;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    @JsonIgnore
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Long getUserId() { return user != null ? user.getId() : null; }

    @JsonIgnore
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public Long getProductId() { return product != null ? product.getId() : null; }

    public EventType getEventType() { return eventType; }
    public void setEventType(EventType eventType) { this.eventType = eventType; }

    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }

    public String getQuery() { return query; }
    public void setQuery(String query) { this.query = query; }

    public Integer getDwellTime() { return dwellTime; }
    public void setDwellTime(Integer dwellTime) { this.dwellTime = dwellTime; }

    public String getDeviceType() { return deviceType; }
    public void setDeviceType(String deviceType) { this.deviceType = deviceType; }

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }

    public String getMetadata() { return metadata; }
    public void setMetadata(String metadata) { this.metadata = metadata; }

    public LocalDateTime getCreatedAt() { return createdAt; }

    public boolean isView() { return EventType.VIEW.equals(eventType); }
    public boolean isPurchase() { return EventType.PURCHASE.equals(eventType); }
    public boolean isAddToCart() { return EventType.ADD_TO_CART.equals(eventType); }
    public boolean isWishlist() { return EventType.WISHLIST.equals(eventType); }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Event that = (Event) o;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "Event{" +
                "id=" + id +
                ", userId=" + getUserId() +
                ", productId=" + getProductId() +
                ", eventType='" + eventType + '\'' +
                ", deviceType='" + deviceType + '\'' +
                ", createdAt=" + createdAt +
                '}';
    }
}
