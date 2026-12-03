package com.reco.productrecommendation.modules.event.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.common.enums.EventType;
import com.reco.productrecommendation.modules.event.dto.EventBatchRequestDTO;
import com.reco.productrecommendation.modules.event.dto.EventRequestDTO;
import com.reco.productrecommendation.modules.event.dto.EventResponseDTO;
import com.reco.productrecommendation.modules.event.service.EventService;
import com.reco.productrecommendation.modules.user.entity.User;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/events")
@Tag(name = "Events", description = "Event logging for recommendation dataset and behavior analytics")
@PreAuthorize("isAuthenticated()")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @PostMapping
    @Operation(summary = "Log a single behavior event")
    public ResponseEntity<ApiResponse<EventResponseDTO>> trackEvent(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody EventRequestDTO request) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        EventResponseDTO event = eventService.trackEvent(request);
        return ResponseEntity.status(201).body(ApiResponse.created(event, "Événement enregistré"));
    }

    @PostMapping("/batch")
    @Operation(summary = "Log a batch of behavior events")
    public ResponseEntity<ApiResponse<List<EventResponseDTO>>> trackBatch(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody EventBatchRequestDTO request) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        List<EventResponseDTO> events = eventService.trackBatch(request.events());
        return ResponseEntity.status(201).body(ApiResponse.created(events, "Batch d'événements enregistré"));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "List events with pagination (Admin only)")
    public ResponseEntity<ApiResponse<Page<EventResponseDTO>>> getEvents(
            @Parameter(description = "Numéro de page") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(eventService.getEvents(pageable), "Événements récupérés"));
    }

    @GetMapping("/user")
    @Operation(summary = "List events for authenticated user")
    public ResponseEntity<ApiResponse<Page<EventResponseDTO>>> getUserEvents(
            @AuthenticationPrincipal User currentUser,
            @Parameter(description = "Numéro de page") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(eventService.getEventsForUser(currentUser.getId(), pageable), "Événements utilisateur récupérés"));
    }

    @GetMapping("/user/page")
    @Operation(summary = "List events for authenticated user with pagination")
    public ResponseEntity<ApiResponse<Page<EventResponseDTO>>> getUserEventsPage(
            @AuthenticationPrincipal User currentUser,
            @Parameter(description = "Numéro de page") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        return ResponseEntity.ok(ApiResponse.success(eventService.getEventsForUser(currentUser.getId(), PageRequest.of(page, size)), "Événements utilisateur récupérés"));
    }

    @GetMapping("/product/{productId}")
    @Operation(summary = "List events for a product")
    public ResponseEntity<ApiResponse<Page<EventResponseDTO>>> getProductEvents(
            @Parameter(description = "ID produit") @PathVariable Long productId,
            @Parameter(description = "Numéro de page") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(eventService.getEventsByProduct(productId, pageable), "Événements produit récupérés"));
    }

    @GetMapping("/session/{sessionId}")
    @Operation(summary = "List events for a session")
    public ResponseEntity<ApiResponse<Page<EventResponseDTO>>> getSessionEvents(
            @Parameter(description = "ID session") @PathVariable String sessionId,
            @Parameter(description = "Numéro de page") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(eventService.getEventsBySession(sessionId, pageable), "Événements session récupérés"));
    }

    @GetMapping("/user/type/{eventType}")
    @Operation(summary = "List events for authenticated user by type")
    public ResponseEntity<ApiResponse<Page<EventResponseDTO>>> getEventsByType(
            @AuthenticationPrincipal User currentUser,
            @Parameter(description = "Type d'événement") @PathVariable EventType eventType,
            @Parameter(description = "Numéro de page") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(eventService.getEventsByType(currentUser.getId(), eventType, pageable), "Événements filtrés récupérés"));
    }

    @GetMapping("/range")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "List events between two dates (Admin only)")
    public ResponseEntity<ApiResponse<List<EventResponseDTO>>> getEventsByRange(
            @Parameter(description = "Date de début") @RequestParam LocalDateTime startDate,
            @Parameter(description = "Date de fin") @RequestParam LocalDateTime endDate) {
        return ResponseEntity.ok(ApiResponse.success(eventService.getEventsByTimeRange(startDate, endDate), "Événements par plage récupérés"));
    }

    @GetMapping("/count")
    @Operation(summary = "Count events for authenticated user")
    public ResponseEntity<ApiResponse<Long>> getEventCount(
            @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        return ResponseEntity.ok(ApiResponse.success(eventService.getEventCount(currentUser.getId()), "Comptage effectué"));
    }
}
