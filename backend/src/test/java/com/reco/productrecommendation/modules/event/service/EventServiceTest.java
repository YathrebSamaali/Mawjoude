package com.reco.productrecommendation.modules.event.service;

import com.reco.productrecommendation.common.enums.EventType;
import com.reco.productrecommendation.modules.event.dto.EventRequestDTO;
import com.reco.productrecommendation.modules.event.dto.EventResponseDTO;
import com.reco.productrecommendation.modules.event.entity.Event;
import com.reco.productrecommendation.modules.event.mapper.EventMapper;
import com.reco.productrecommendation.modules.event.repository.EventRepository;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EventServiceTest {

    @Mock
    private EventRepository eventRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private EventMapper eventMapper;

    @InjectMocks
    private EventService eventService;

    @Test
    void trackEvent_shouldPersistAndReturnResponse() {
        EventRequestDTO request = new EventRequestDTO(
                1L,
                10L,
                EventType.VIEW,
                "session-abc",
                "wireless headset",
                25,
                "MOBILE",
                "homepage",
                "{\"source\":\"recommendation\"}"
        );

        User user = new User();
        user.setId(1L);

        Product product = new Product();
        product.setId(10L);

        Event persisted = new Event();
        persisted.setId(100L);
        persisted.setUser(user);
        persisted.setProduct(product);
        persisted.setEventType(EventType.VIEW);
        persisted.setSessionId("session-abc");
        persisted.setQuery("wireless headset");
        persisted.setDwellTime(25);
        persisted.setDeviceType("MOBILE");
        persisted.setSource("homepage");
        persisted.setMetadata("{\"source\":\"recommendation\"}");

        EventResponseDTO response = new EventResponseDTO(
                100L,
                EventType.VIEW,
                1L,
                10L,
                "session-abc",
                "wireless headset",
                25,
                "MOBILE",
                "homepage",
                "{\"source\":\"recommendation\"}",
                null
        );

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(productRepository.findById(10L)).thenReturn(Optional.of(product));
        when(eventMapper.toEntity(any(EventRequestDTO.class), any(User.class), any(Product.class))).thenReturn(persisted);
        when(eventRepository.save(any(Event.class))).thenReturn(persisted);
        when(eventMapper.toResponseDTO(persisted)).thenReturn(response);

        EventResponseDTO result = eventService.trackEvent(request);

        ArgumentCaptor<Event> captor = ArgumentCaptor.forClass(Event.class);
        verify(eventRepository).save(captor.capture());

        Event saved = captor.getValue();
        assertEquals(EventType.VIEW, saved.getEventType());
        assertEquals("session-abc", saved.getSessionId());
        assertEquals("wireless headset", saved.getQuery());
        assertEquals(25, saved.getDwellTime());
        assertEquals("MOBILE", saved.getDeviceType());
        assertEquals("homepage", saved.getSource());
        assertEquals("{\"source\":\"recommendation\"}", saved.getMetadata());
        assertEquals(response, result);
    }

    @Test
    void trackBatch_shouldPersistAllEvents() {
        EventRequestDTO first = new EventRequestDTO(
                1L,
                10L,
                EventType.SEARCH,
                "session-a",
                "gaming mouse",
                null,
                "DESKTOP",
                "search",
                null
        );
        EventRequestDTO second = new EventRequestDTO(
                1L,
                10L,
                EventType.ADD_TO_CART,
                "session-a",
                null,
                null,
                "DESKTOP",
                "product-page",
                "{\"quantity\":1}"
        );

        User user = new User();
        user.setId(1L);
        Product product = new Product();
        product.setId(10L);

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(productRepository.findById(10L)).thenReturn(Optional.of(product));
        when(eventRepository.saveAll(any())).thenAnswer(invocation -> invocation.getArgument(0));

        List<EventResponseDTO> result = eventService.trackBatch(List.of(first, second));

        assertEquals(2, result.size());
        verify(eventRepository).saveAll(any());
    }
}
