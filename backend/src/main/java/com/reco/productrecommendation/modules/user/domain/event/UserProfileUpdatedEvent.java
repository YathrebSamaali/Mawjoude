package com.reco.productrecommendation.modules.user.domain.event;

import com.reco.productrecommendation.modules.user.entity.User;
import java.time.LocalDateTime;

/**
 * Domain event published when a user's profile is updated.
 * Can be listened by other modules (analytics, notification, etc).
 */
public class UserProfileUpdatedEvent {

    private final Long userId;
    private final String email;
    private final String name;
    private final String phoneNumber;
    private final String address;
    private final LocalDateTime updatedAt;

    public UserProfileUpdatedEvent(User user) {
        this.userId = user.getId();
        this.email = user.getEmail();
        this.name = user.getName();
        this.phoneNumber = user.getPhoneNumber();
        this.address = user.getAddress();
        this.updatedAt = user.getUpdatedAt();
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

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public String getAddress() {
        return address;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    @Override
    public String toString() {
        return "UserProfileUpdatedEvent{" +
                "userId=" + userId +
                ", email='" + email + '\'' +
                ", name='" + name + '\'' +
                ", updatedAt=" + updatedAt +
                '}';
    }
}
