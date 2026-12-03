package com.reco.productrecommendation.modules.activity.listener;

import com.reco.productrecommendation.common.enums.EventType;
import com.reco.productrecommendation.modules.activity.service.UserActivityService;
import com.reco.productrecommendation.modules.event.entity.Event;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.util.HashMap;
import java.util.Map;

@Component
public class UserActivityEventListener {
    private static final Logger LOGGER = LoggerFactory.getLogger(UserActivityEventListener.class);

    private final UserActivityService userActivityService;

    public UserActivityEventListener(UserActivityService userActivityService) {
        this.userActivityService = userActivityService;
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onEventSaved(Event event) {
        try {
            String activityType = mapEventTypeToActivityType(event.getEventType());
            if (activityType == null) {
                return;
            }

            Map<String, Object> metadata = new HashMap<>();
            metadata.put("eventId", event.getId());
            metadata.put("eventType", event.getEventType().name());
            if (event.getSessionId() != null) {
                metadata.put("sessionId", event.getSessionId());
            }
            if (event.getQuery() != null) {
                metadata.put("searchQuery", event.getQuery());
            }
            if (event.getDwellTime() != null) {
                metadata.put("dwellTime", event.getDwellTime());
            }
            if (event.getDeviceType() != null) {
                metadata.put("deviceType", event.getDeviceType());
            }
            if (event.getSource() != null) {
                metadata.put("source", event.getSource());
            }
            if (event.getMetadata() != null) {
                metadata.put("originalMetadata", event.getMetadata());
            }

            userActivityService.trackActivity(
                    event.getUserId(),
                    event.getProductId(),
                    null,
                    activityType,
                    metadata
            );
        } catch (Exception e) {
            LOGGER.error("Failed to sync event to user_activity: eventId={}", event.getId(), e);
        }
    }

    private String mapEventTypeToActivityType(EventType eventType) {
        return switch (eventType) {
            case VIEW, PRODUCT_VIEW -> "VIEW_PRODUCT";
            case CLICK, PRODUCT_CLICK -> "CLICK_PRODUCT";
            case SEARCH -> "SEARCH";
            case ADD_TO_CART -> "ADD_TO_CART";
            case REMOVE_FROM_CART -> "REMOVE_FROM_CART";
            case CLEAR_CART -> "REMOVE_FROM_CART";
            case WISHLIST, ADD_TO_WISHLIST -> "ADD_TO_WISHLIST";
            case REMOVE_FROM_WISHLIST -> "REMOVE_FROM_WISHLIST";
            case REVIEW, REVIEW_SUBMITTED -> "REVIEW";
            case PURCHASE, SHARE, BROWSE -> null;
        };
    }
}
