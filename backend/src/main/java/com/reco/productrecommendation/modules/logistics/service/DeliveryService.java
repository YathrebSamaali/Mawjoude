package com.reco.productrecommendation.modules.logistics.service;

import com.reco.productrecommendation.modules.logistics.dto.CreateDeliveryRequest;
import com.reco.productrecommendation.modules.logistics.entity.Delivery;
import com.reco.productrecommendation.modules.logistics.entity.DeliveryCompany;
import com.reco.productrecommendation.modules.logistics.entity.DeliveryStatus;
import com.reco.productrecommendation.modules.logistics.entity.DeliveryEvent;
import com.reco.productrecommendation.modules.logistics.dto.DeliveryWebhookRequest;
import com.reco.productrecommendation.modules.logistics.provider.CreateShipmentRequest;
import com.reco.productrecommendation.modules.logistics.provider.DeliveryProvider;
import com.reco.productrecommendation.modules.logistics.provider.ShipmentResponse;
import com.reco.productrecommendation.modules.logistics.repository.DeliveryCompanyRepository;
import com.reco.productrecommendation.modules.logistics.repository.DeliveryRepository;
import com.reco.productrecommendation.modules.logistics.repository.DeliveryEventRepository;
import com.reco.productrecommendation.common.enums.OrderStatus;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.exception.OrderNotFoundException;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@Service
@Transactional
public class DeliveryService {
    private final DeliveryRepository deliveryRepository;
    private final DeliveryCompanyRepository companyRepository;
    private final OrderRepository orderRepository;
    private final HubReceptionService hubReceptionService;
    private final DeliveryProvider deliveryProvider;
    private final DeliveryEventRepository eventRepository;

    public DeliveryService(DeliveryRepository deliveryRepository, DeliveryCompanyRepository companyRepository,
                           OrderRepository orderRepository, HubReceptionService hubReceptionService,
                           DeliveryProvider deliveryProvider, DeliveryEventRepository eventRepository) {
        this.deliveryRepository = deliveryRepository;
        this.companyRepository = companyRepository;
        this.orderRepository = orderRepository;
        this.hubReceptionService = hubReceptionService;
        this.deliveryProvider = deliveryProvider;
        this.eventRepository = eventRepository;
    }

    @Transactional(readOnly = true)
    public Page<Delivery> list(Pageable pageable) {
        return deliveryRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    @Transactional(readOnly = true)
    public Page<Delivery> listFailed(Pageable pageable) {
        return deliveryRepository.findAllByStatusOrderByCreatedAtDesc(DeliveryStatus.FAILED, pageable);
    }

    @Transactional(readOnly = true)
    public Delivery getById(Long id) {
        return deliveryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Livraison non trouvée: " + id));
    }

    public Delivery assignCarrier(Long id, Long deliveryCompanyId) {
        Delivery delivery = getById(id);
        DeliveryCompany company = companyRepository.findByIdAndActiveTrue(deliveryCompanyId)
                .orElseThrow(() -> new IllegalArgumentException("Transporteur actif introuvable: " + deliveryCompanyId));
        delivery.setDeliveryCompany(company);
        return deliveryRepository.save(delivery);
    }

    public Delivery markReturned(Long id) {
        Delivery delivery = getById(id);
        if (delivery.getStatus() == DeliveryStatus.DELIVERED || delivery.getStatus() == DeliveryStatus.CANCELLED) {
            throw new IllegalStateException("Cette livraison ne peut pas être renvoyée dans cet état");
        }
        delivery.setStatus(DeliveryStatus.RETURNED);
        delivery.setReturnedAt(java.time.LocalDateTime.now());
        updateGlobalOrderStatus(delivery, DeliveryStatus.RETURNED);
        return deliveryRepository.save(delivery);
    }

    public Delivery create(Long orderId, CreateDeliveryRequest request) {
        if (!hubReceptionService.isOrderReadyForDelivery(orderId)) {
            throw new IllegalStateException("La commande est incomplète: tous les produits ne sont pas reçus au hub");
        }
        if (deliveryRepository.existsByOrderId(orderId)) {
            throw new IllegalStateException("Une livraison existe déjà pour cette commande");
        }

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> OrderNotFoundException.byId(orderId));
        DeliveryCompany company = companyRepository.findByIdAndActiveTrue(request.deliveryCompanyId())
                .orElseThrow(() -> new IllegalArgumentException("Transporteur actif introuvable"));
        BigDecimal codAmount = "cash_on_delivery".equalsIgnoreCase(order.getPaymentMethod())
                ? order.getTotal() : BigDecimal.ZERO;
        String customerName = ((order.getCustomerFirstName() == null ? "" : order.getCustomerFirstName()) + " "
                + (order.getCustomerLastName() == null ? "" : order.getCustomerLastName())).trim();

        ShipmentResponse shipment = deliveryProvider.createShipment(new CreateShipmentRequest(
                order.getId(), customerName, order.getCustomerPhone(), order.getShippingAddress(), codAmount));
        Delivery delivery = new Delivery();
        delivery.setOrder(order);
        delivery.setDeliveryCompany(company);
        delivery.setTrackingNumber(shipment.trackingNumber());
        delivery.setStatus(DeliveryStatus.CREATED);
        delivery.setShippingFee(order.getDeliveryFee() == null ? BigDecimal.ZERO : order.getDeliveryFee());
        delivery.setCodAmount(codAmount);
        return deliveryRepository.save(delivery);
    }

    public Delivery cancel(Long id) {
        Delivery delivery = getById(id);
        if (delivery.getStatus() == DeliveryStatus.DELIVERED || delivery.getStatus() == DeliveryStatus.RETURNED) {
            throw new IllegalStateException("Cette livraison ne peut plus être annulée");
        }
        deliveryProvider.cancelShipment(delivery.getTrackingNumber());
        delivery.setStatus(DeliveryStatus.CANCELLED);
        return deliveryRepository.save(delivery);
    }

    public Delivery processWebhook(String provider, DeliveryWebhookRequest request, String rawPayload) {
        Delivery delivery = deliveryRepository.findByTrackingNumber(request.trackingNumber())
                .orElseThrow(() -> new IllegalArgumentException("Tracking introuvable"));
        DeliveryStatus internalStatus = mapStatus(request.status());
        String eventKey = request.eventId() == null || request.eventId().isBlank()
                ? request.status().toUpperCase() + ":" + sha256(rawPayload)
                : provider + ":" + request.eventId();
        if (eventRepository.existsByDeliveryIdAndEventKey(delivery.getId(), eventKey)) {
            return delivery;
        }

        DeliveryEvent event = new DeliveryEvent();
        event.setDelivery(delivery);
        event.setExternalStatus(request.status());
        event.setInternalStatus(internalStatus);
        event.setEventKey(eventKey);
        event.setPayloadReference(sha256(rawPayload));
        eventRepository.save(event);

        delivery.setStatus(internalStatus);
        applyTimestamps(delivery, internalStatus);
        delivery.setFailureReason(request.failureReason());
        updateGlobalOrderStatus(delivery, internalStatus);
        return deliveryRepository.save(delivery);
    }

    private DeliveryStatus mapStatus(String externalStatus) {
        return switch (externalStatus.trim().toUpperCase()) {
            case "CREATED", "NEW", "LABEL_CREATED" -> DeliveryStatus.CREATED;
            case "WAITING_FOR_PICKUP", "READY_FOR_PICKUP" -> DeliveryStatus.WAITING_FOR_PICKUP;
            case "PICKED_UP", "COLLECTED" -> DeliveryStatus.PICKED_UP;
            case "IN_TRANSIT", "SHIPPED", "ON_THE_WAY" -> DeliveryStatus.IN_TRANSIT;
            case "OUT_FOR_DELIVERY", "DELIVERY_ATTEMPT" -> DeliveryStatus.OUT_FOR_DELIVERY;
            case "DELIVERED", "COMPLETED" -> DeliveryStatus.DELIVERED;
            case "FAILED", "DELIVERY_FAILED" -> DeliveryStatus.FAILED;
            case "RETURNED", "RETURN_TO_SENDER" -> DeliveryStatus.RETURNED;
            case "CANCELLED", "CANCELED" -> DeliveryStatus.CANCELLED;
            default -> throw new IllegalArgumentException("Statut transporteur inconnu: " + externalStatus);
        };
    }

    private void applyTimestamps(Delivery delivery, DeliveryStatus status) {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        switch (status) {
            case PICKED_UP -> delivery.setPickedUpAt(now);
            case IN_TRANSIT -> delivery.setInTransitAt(now);
            case OUT_FOR_DELIVERY -> delivery.setOutForDeliveryAt(now);
            case DELIVERED -> delivery.setDeliveredAt(now);
            case FAILED -> delivery.setFailedAt(now);
            case RETURNED -> delivery.setReturnedAt(now);
            default -> { }
        }
    }

    private void updateGlobalOrderStatus(Delivery delivery, DeliveryStatus status) {
        Order order = delivery.getOrder();
        switch (status) {
            case DELIVERED -> order.setStatus(OrderStatus.DELIVERED);
            case RETURNED -> order.setStatus(OrderStatus.RETURNED);
            case FAILED -> order.setStatus(OrderStatus.SHIPPED);
            case PICKED_UP, IN_TRANSIT, OUT_FOR_DELIVERY -> order.setStatus(OrderStatus.SHIPPED);
            default -> { }
        }
        orderRepository.save(order);
    }

    private String sha256(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest((value == null ? "" : value).getBytes(StandardCharsets.UTF_8));
            StringBuilder result = new StringBuilder();
            for (byte item : digest) result.append(String.format("%02x", item));
            return result.toString();
        } catch (java.security.NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 indisponible", ex);
        }
    }
}