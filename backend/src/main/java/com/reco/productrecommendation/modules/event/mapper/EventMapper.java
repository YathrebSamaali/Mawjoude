package com.reco.productrecommendation.modules.event.mapper;

import com.reco.productrecommendation.modules.event.dto.EventRequestDTO;
import com.reco.productrecommendation.modules.event.dto.EventResponseDTO;
import com.reco.productrecommendation.modules.event.entity.Event;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.user.entity.User;
import org.springframework.stereotype.Component;

@Component
public class EventMapper {

    public EventResponseDTO toResponseDTO(Event event) {
        if (event == null) {
            return null;
        }
        return new EventResponseDTO(
                event.getId(),
                event.getEventType(),
                event.getUserId(),
                event.getProductId(),
                event.getSessionId(),
                event.getQuery(),
                event.getDwellTime(),
                event.getDeviceType(),
                event.getSource(),
                event.getMetadata(),
                event.getCreatedAt()
        );
    }

    public Event toEntity(EventRequestDTO request, User user, Product product) {
        Event event = new Event();
        event.setUser(user);
        event.setProduct(product);
        event.setEventType(request.eventType());
        event.setSessionId(request.sessionId());
        event.setQuery(request.query());
        event.setDwellTime(request.dwellTime());
        event.setDeviceType(request.deviceType());
        event.setSource(request.source());
        event.setMetadata(request.metadata());
        return event;
    }
}
