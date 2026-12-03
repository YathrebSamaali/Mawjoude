package com.reco.productrecommendation.modules.notification.mapper;

import com.reco.productrecommendation.modules.notification.dto.NotificationResponseDTO;
import com.reco.productrecommendation.modules.notification.entity.Notification;
import org.springframework.stereotype.Component;

@Component
public class NotificationMapper {

    public NotificationResponseDTO toResponseDTO(Notification notification) {
        if (notification == null) {
            return null;
        }

        return new NotificationResponseDTO(
                notification.getId(),
                notification.getUser() != null ? notification.getUser().getId() : null,
                notification.getUser() != null ? notification.getUser().getEmail() : null,
                notification.getTitle(),
                notification.getMessage(),
                notification.getType(),
                notification.getChannel(),
                notification.isRead(),
                notification.getStatus(),
                notification.getCreatedAt(),
                notification.getSentAt(),
                notification.getActionType(),
                notification.getEntityType(),
                notification.getEntityId(),
                notification.getActionUrl()
        );
    }
}
