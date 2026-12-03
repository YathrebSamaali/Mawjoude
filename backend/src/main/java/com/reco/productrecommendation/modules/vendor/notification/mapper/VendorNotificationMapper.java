package com.reco.productrecommendation.modules.vendor.notification.mapper;

import com.reco.productrecommendation.modules.vendor.notification.dto.VendorNotificationResponseDTO;
import com.reco.productrecommendation.modules.vendor.notification.entity.VendorNotification;
import org.springframework.stereotype.Component;

@Component
public class VendorNotificationMapper {

    public VendorNotificationResponseDTO toResponseDTO(VendorNotification notification) {
        if (notification == null) {
            return null;
        }

        return new VendorNotificationResponseDTO(
                notification.getId(),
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