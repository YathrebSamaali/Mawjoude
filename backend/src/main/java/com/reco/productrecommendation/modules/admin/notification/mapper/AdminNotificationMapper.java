package com.reco.productrecommendation.modules.admin.notification.mapper;

import com.reco.productrecommendation.modules.admin.notification.dto.AdminNotificationResponseDTO;
import com.reco.productrecommendation.modules.admin.notification.entity.AdminNotification;
import org.springframework.stereotype.Component;

@Component
public class AdminNotificationMapper {

    public AdminNotificationResponseDTO toResponseDTO(AdminNotification notification) {
        if (notification == null) {
            return null;
        }

        return new AdminNotificationResponseDTO(
                notification.getId(),
                notification.getAdmin() != null ? notification.getAdmin().getId() : null,
                notification.getAdmin() != null ? notification.getAdmin().getEmail() : null,
                notification.getTitle(),
                notification.getMessage(),
                notification.getType(),
                notification.getChannel(),
                notification.isRead(),
                notification.getStatus(),
                notification.getCreatedAt(),
                notification.getActionType(),
                notification.getEntityType(),
                notification.getEntityId(),
                notification.getActionUrl()
        );
    }
}
