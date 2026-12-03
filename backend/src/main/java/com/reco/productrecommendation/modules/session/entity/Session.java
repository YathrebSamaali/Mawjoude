package com.reco.productrecommendation.modules.session.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import com.reco.productrecommendation.modules.user.entity.User;
import java.time.LocalDateTime;
import java.time.temporal.Temporal;
import java.util.Objects;

/**
 * Session entity - Tracks user sessions for session-based interactions and analytics
 * Supports both authenticated and anonymous session tracking
 */
@Entity
@Table(name = "sessions", indexes = {
    @Index(name = "idx_session_session_id", columnList = "session_id", unique = true),
    @Index(name = "idx_session_user_created", columnList = "user_id,created_at DESC"),
    @Index(name = "idx_session_last_activity", columnList = "last_activity DESC")
})
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Session {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "session_id", length = 255, nullable = false, unique = true)
    private String sessionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "last_activity", nullable = false)
    private LocalDateTime lastActivity;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Column(name = "active", nullable = false)
    private Boolean active = true;

    @Column(name = "ip_address", length = 45)
    private String ipAddress;

    @Column(name = "user_agent", columnDefinition = "TEXT")
    private String userAgent;

    @Column(name = "device_type", length = 50)
    private String deviceType;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.lastActivity = LocalDateTime.now();
        this.active = true;
    }

    @PreUpdate
    protected void onUpdate() {
        this.lastActivity = LocalDateTime.now();
    }

    public Session() {}

    public Session(String sessionId) {
        this.sessionId = sessionId;
    }

    public Session(String sessionId, User user) {
        this.sessionId = sessionId;
        this.user = user;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }

    @JsonIgnore
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Long getUserId() { return user != null ? user.getId() : null; }

    public LocalDateTime getCreatedAt() { return createdAt; }

    public LocalDateTime getLastActivity() { return lastActivity; }
    public void setLastActivity(LocalDateTime lastActivity) { this.lastActivity = lastActivity; }

    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }

    public Boolean getActive() { return active != null ? active : isActive(); }
    public void setActive(boolean active) { this.active = active; }

    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }

    public String getUserAgent() { return userAgent; }
    public void setUserAgent(String userAgent) { this.userAgent = userAgent; }

    public String getDeviceType() { return deviceType; }
    public void setDeviceType(String deviceType) { this.deviceType = deviceType; }

    public boolean isActive() {
        return LocalDateTime.now().minusHours(24).isBefore(lastActivity);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Session session = (Session) o;
        return Objects.equals(id, session.id) && Objects.equals(sessionId, session.sessionId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id, sessionId);
    }

    @Override
    public String toString() {
        return "Session{" +
                "id=" + id +
                ", sessionId='" + sessionId + '\'' +
                ", userId=" + getUserId() +
                ", deviceType='" + deviceType + '\'' +
                ", createdAt=" + createdAt +
                ", lastActivity=" + lastActivity +
                '}';
    }

    public void setUserId(Long userId) {
        if (userId == null) {
            this.user = null;
            return;
        }
        User u = new User();
        u.setId(userId);
        this.user = u;
    }
    public void setStartTime(LocalDateTime startTime) { this.createdAt = startTime; }

    public void setEndTime(Long ignored) { /* kept for binary compatibility if called with Long */ }

    public void setLastActivityTime(LocalDateTime time) { this.lastActivity = time; }

    public LocalDateTime getEndTimeNullable() { return this.endTime; }

    public Temporal getStartTime() { return this.createdAt; }
}
