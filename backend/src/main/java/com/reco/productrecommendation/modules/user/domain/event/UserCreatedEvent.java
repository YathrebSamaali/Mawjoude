package com.reco.productrecommendation.modules.user.domain.event;

import com.reco.productrecommendation.modules.user.entity.User;
import java.time.LocalDateTime;

/**
 * Domain event published when a new user is created.
 * Can be listened by other modules (auth, notification, analytics, etc).
 */
public class UserCreatedEvent {

    private final Long userId;
    private final String email;
    private final String name;
    private final LocalDateTime createdAt;

    public UserCreatedEvent(User user) {
        this.userId = user.getId();
        this.email = user.getEmail();
        this.name = user.getName();
        this.createdAt = user.getCreatedAt();
    }

    public Long getUserId() {
        return userId;
    }

    public String getEmail() {
        return email;
    }

    public String getName() {
        return name;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    @Override
    public String toString() {
        return "UserCreatedEvent{" +
                "userId=" + userId +
                ", email='" + email + '\'' +
                ", name='" + name + '\'' +
                ", createdAt=" + createdAt +
                '}';
    }
}
