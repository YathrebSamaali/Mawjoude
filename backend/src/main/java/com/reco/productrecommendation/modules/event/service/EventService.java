package com.reco.productrecommendation.modules.event.service;

import com.reco.productrecommendation.common.enums.EventType;
import com.reco.productrecommendation.exceptions.ResourceNotFoundException;
import com.reco.productrecommendation.modules.event.dto.EventRequestDTO;
import com.reco.productrecommendation.modules.event.dto.EventResponseDTO;
import com.reco.productrecommendation.modules.event.entity.Event;
import com.reco.productrecommendation.modules.event.mapper.EventMapper;
import com.reco.productrecommendation.modules.event.repository.EventRepository;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepository;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@Transactional
public class EventService {

    private final EventRepository eventRepository;
    private final UserRepositoryPort userRepository;
    private final ProductRepository productRepository;
    private final EventMapper eventMapper;
    private final org.springframework.context.ApplicationEventPublisher eventPublisher;

    @Autowired
    public EventService(EventRepository eventRepository,
                        UserRepositoryPort userRepository,
                        ProductRepository productRepository,
                        EventMapper eventMapper,
                        org.springframework.context.ApplicationEventPublisher eventPublisher) {
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.eventMapper = eventMapper;
        this.eventPublisher = eventPublisher;
    }

    public EventService(EventRepository eventRepository,
                        UserRepository userRepository,
                        ProductRepository productRepository,
                        EventMapper eventMapper,
                        org.springframework.context.ApplicationEventPublisher eventPublisher) {
        this(eventRepository,
                new UserRepositoryPortAdapter(userRepository),
                productRepository,
                eventMapper,
                eventPublisher);
    }

    private record UserRepositoryPortAdapter(UserRepository delegate) implements UserRepositoryPort {
        @Override
        public Optional<User> findById(Long id) {
            return delegate.findByIdAndDeletedAtIsNull(id);
        }

        @Override
        public Optional<User> findByEmail(String email) {
            return delegate.findByEmailAndDeletedAtIsNull(email);
        }

        @Override
        public Optional<User> findByEmailVerificationToken(String token) {
            return delegate.findByEmailVerificationTokenAndDeletedAtIsNull(token);
        }

        @Override
        public boolean existsByEmail(String email) {
            return delegate.existsByEmailAndDeletedAtIsNull(email);
        }

        @Override
        public Page<User> findAll(Pageable pageable) {
            return delegate.findAllByDeletedAtIsNull(pageable);
        }

        @Override
        public List<User> findAllUsers() {
            return delegate.findAllByDeletedAtIsNull();
        }

        @Override
        public Page<User> findActiveUsers(Pageable pageable) {
            return delegate.findByIsActiveTrueAndDeletedAtIsNull(pageable);
        }

        @Override
        public User save(User user) {
            return delegate.save(user);
        }

        @Override
        public void deleteById(Long id) {
            delegate.deleteById(id);
        }

        @Override
        public void delete(User user) {
            delegate.delete(user);
        }

        @Override
        public long count() {
            return delegate.countByDeletedAtIsNull();
        }

        @Override
        public boolean existsById(Long id) {
            return delegate.existsById(id);
        }
    }

    public EventResponseDTO trackEvent(EventRequestDTO request) {
        validateRequest(request);

        User user = resolveUser(request.userId());
        Product product = resolveProduct(request.productId(), request.eventType());

        Event event = eventMapper.toEntity(request, user, product);
        Event saved = eventRepository.save(event);
        publishEvent(saved);
        return eventMapper.toResponseDTO(saved);
    }

    public List<EventResponseDTO> trackBatch(List<EventRequestDTO> requests) {
        if (requests == null || requests.isEmpty()) {
            return List.of();
        }

        Map<Long, User> users = new HashMap<>();
        Map<Long, Product> products = new HashMap<>();
        List<Event> events = new ArrayList<>(requests.size());

        for (EventRequestDTO request : requests) {
            validateRequest(request);
            User user = resolveUserCached(request.userId(), users);
            Product product = resolveProductCached(request.productId(), request.eventType(), products);
            events.add(eventMapper.toEntity(request, user, product));
        }

        List<Event> saved = eventRepository.saveAll(events);
        saved.forEach(this::publishEvent);
        return saved.stream().map(eventMapper::toResponseDTO).toList();
    }

    @Transactional(readOnly = true)
    public Page<EventResponseDTO> getEvents(Pageable pageable) {
        return eventRepository.findAll(pageable).map(eventMapper::toResponseDTO);
    }

    @Transactional(readOnly = true)
    public Page<EventResponseDTO> getEventsForUser(Long userId, Pageable pageable) {
        return eventRepository.findByUser_Id(userId, pageable).map(eventMapper::toResponseDTO);
    }

    @Transactional(readOnly = true)
    public List<EventResponseDTO> getAllEventsForUser(Long userId) {
        return eventRepository.findByUser_Id(userId).stream()
                .map(eventMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EventResponseDTO> getEventsByProduct(Long productId) {
        return eventRepository.findByProduct_Id(productId).stream()
                .map(eventMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public Page<EventResponseDTO> getEventsByProduct(Long productId, Pageable pageable) {
        return eventRepository.findByProduct_Id(productId, pageable).map(eventMapper::toResponseDTO);
    }

    @Transactional(readOnly = true)
    public List<EventResponseDTO> getEventsBySession(String sessionId) {
        return eventRepository.findBySessionId(sessionId).stream()
                .map(eventMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public Page<EventResponseDTO> getEventsBySession(String sessionId, Pageable pageable) {
        return eventRepository.findBySessionId(sessionId, pageable).map(eventMapper::toResponseDTO);
    }

    @Transactional(readOnly = true)
    public List<EventResponseDTO> getEventsByType(Long userId, EventType eventType) {
        return eventRepository.findByUser_IdAndEventType(userId, eventType).stream()
                .map(eventMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public Page<EventResponseDTO> getEventsByType(Long userId, EventType eventType, Pageable pageable) {
        return eventRepository.findByUser_IdAndEventType(userId, eventType, pageable).map(eventMapper::toResponseDTO);
    }

    @Transactional(readOnly = true)
    public List<EventResponseDTO> getEventsByTimeRange(LocalDateTime startDate, LocalDateTime endDate) {
        return eventRepository.findByCreatedAtBetween(startDate, endDate).stream()
                .map(eventMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public long getEventCount(Long userId) {
        return eventRepository.countByUser_Id(userId);
    }

    private void validateRequest(EventRequestDTO request) {
        if (request == null || request.eventType() == null) {
            throw new IllegalArgumentException("Event type is required");
        }
        if (request.requiresProduct() && request.productId() == null) {
            throw new IllegalArgumentException("productId is required for this event type");
        }
    }

    private User resolveUser(Long userId) {
        if (userId == null) {
            return null;
        }
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));
    }

    private Product resolveProduct(Long productId, EventType eventType) {
        if (productId == null) {
            return null;
        }
        return productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé avec l'ID: " + productId));
    }

    private User resolveUserCached(Long userId, Map<Long, User> cache) {
        if (userId == null) {
            return null;
        }
        return cache.computeIfAbsent(userId, id -> resolveUser(id));
    }

    private Product resolveProductCached(Long productId, EventType eventType, Map<Long, Product> cache) {
        if (productId == null) {
            return null;
        }
        return cache.computeIfAbsent(productId, id -> resolveProduct(id, eventType));
    }

    private void publishEvent(Event event) {
        eventPublisher.publishEvent(event);
    }
}
