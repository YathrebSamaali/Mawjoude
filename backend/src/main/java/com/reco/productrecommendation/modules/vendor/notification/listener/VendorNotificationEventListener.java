package com.reco.productrecommendation.modules.vendor.notification.listener;

import com.reco.productrecommendation.modules.notification.enums.NotificationChannel;
import com.reco.productrecommendation.modules.notification.enums.NotificationType;
import com.reco.productrecommendation.modules.order.domain.event.OrderCancelledEvent;
import com.reco.productrecommendation.modules.order.domain.event.OrderCreatedEvent;
import com.reco.productrecommendation.modules.order.domain.event.OrderStatusChangedEvent;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.entity.OrderItem;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.product.domain.event.StockLowEvent;
import com.reco.productrecommendation.modules.product.domain.event.StockOutEvent;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.review.domain.event.ReviewCreatedEvent;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import com.reco.productrecommendation.modules.vendor.notification.service.VendorNotificationService;
import com.reco.productrecommendation.modules.vendor.repository.VendorRepository;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
public class VendorNotificationEventListener {

    private final VendorNotificationService vendorNotificationService;
    private final VendorRepository vendorRepository;
    private final OrderRepository orderRepository;

    public VendorNotificationEventListener(VendorNotificationService vendorNotificationService,
                                           VendorRepository vendorRepository,
                                           OrderRepository orderRepository) {
        this.vendorNotificationService = vendorNotificationService;
        this.vendorRepository = vendorRepository;
        this.orderRepository = orderRepository;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onOrderCreated(OrderCreatedEvent event) {
        Order order = orderRepository.findById(event.getOrderId()).orElse(null);
        if (order == null || order.getItems() == null) return;

        // Group items by vendor
        Map<Vendor, List<OrderItem>> itemsByVendor = order.getItems().stream()
                .collect(Collectors.groupingBy(item -> item.getProduct().getVendor()));

        // Create notification for each vendor
        itemsByVendor.forEach((vendor, items) -> {
            if (vendor != null) {
                int itemCount = items.stream().mapToInt(OrderItem::getQuantity).sum();
                String message = String.format("Nouvelle commande #%s contenant %d de vos produits pour un total de %s EUR",
                        event.getOrderId(), itemCount, event.getOrderTotal());
                vendorNotificationService.createNotification(
                        vendor,
                        "Nouvelle commande reçue",
                        message,
                        NotificationType.ORDER,
                        NotificationChannel.INTERNAL,
                        "VIEW_ORDER",
                        "ORDER",
                        event.getOrderId(),
                        "/vendor/orders/" + event.getOrderId()
                );
            }
        });
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onOrderStatusChanged(OrderStatusChangedEvent event) {
        Order order = orderRepository.findById(event.getOrderId()).orElse(null);
        if (order == null || order.getItems() == null) return;

        // Group items by vendor
        Map<Vendor, List<OrderItem>> itemsByVendor = order.getItems().stream()
                .collect(Collectors.groupingBy(item -> item.getProduct().getVendor()));

        // Create notification for each vendor
        itemsByVendor.forEach((vendor, items) -> {
            if (vendor != null) {
                String message = String.format("La commande #%s a changé de statut : %s → %s",
                        event.getOrderId(), event.getPreviousStatus(), event.getNewStatus());
                vendorNotificationService.createNotification(
                        vendor,
                        "Statut de commande modifié",
                        message,
                        NotificationType.ORDER,
                        NotificationChannel.INTERNAL,
                        "VIEW_ORDER",
                        "ORDER",
                        event.getOrderId(),
                        "/vendor/orders/" + event.getOrderId()
                );
            }
        });
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onOrderCancelled(OrderCancelledEvent event) {
        Order order = orderRepository.findById(event.getOrderId()).orElse(null);
        if (order == null || order.getItems() == null) return;

        // Group items by vendor
        Map<Vendor, List<OrderItem>> itemsByVendor = order.getItems().stream()
                .collect(Collectors.groupingBy(item -> item.getProduct().getVendor()));

        // Create notification for each vendor
        itemsByVendor.forEach((vendor, items) -> {
            if (vendor != null) {
                String message = String.format("La commande #%s a été annulée. Raison: %s",
                        event.getOrderId(), event.getCancellationReason());
                vendorNotificationService.createNotification(
                        vendor,
                        "Commande annulée",
                        message,
                        NotificationType.ORDER,
                        NotificationChannel.INTERNAL,
                        "VIEW_ORDER",
                        "ORDER",
                        event.getOrderId(),
                        "/vendor/orders/" + event.getOrderId()
                );
            }
        });
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onReviewCreated(ReviewCreatedEvent event) {
        Vendor vendor = vendorRepository.findById(event.getVendorId()).orElse(null);
        if (vendor == null) return;

        String message = String.format("Nouvel avis de %s (%d/5 étoiles) sur votre produit : %s",
                event.getUserName(), event.getRating(), event.getComment() != null ? event.getComment().substring(0, Math.min(100, event.getComment().length())) : "");
        vendorNotificationService.createNotification(
                vendor,
                "Nouvel avis client",
                message,
                NotificationType.REVIEW,
                NotificationChannel.INTERNAL,
                "VIEW_REVIEW",
                "REVIEW",
                event.getReviewId(),
                "/vendor/reviews/" + event.getReviewId()
        );
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onStockLow(StockLowEvent event) {
        Vendor vendor = vendorRepository.findById(event.getVendorId()).orElse(null);
        if (vendor == null) return;

        String message = String.format("Alerte stock faible : %s (Stock actuel: %d, Seuil minimum: %d)",
                event.getProductName(), event.getCurrentStock(), event.getMinStock());
        vendorNotificationService.createNotification(
                vendor,
                "Stock faible",
                message,
                NotificationType.STOCK,
                NotificationChannel.INTERNAL
        );
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onStockOut(StockOutEvent event) {
        Vendor vendor = vendorRepository.findById(event.getVendorId()).orElse(null);
        if (vendor == null) return;

        String message = String.format("Rupture de stock : %s est en rupture de stock. Veuillez réapprovisionner rapidement.",
                event.getProductName());
        vendorNotificationService.createNotification(
                vendor,
                "Rupture de stock",
                message,
                NotificationType.STOCK,
                NotificationChannel.INTERNAL,
                "VIEW_PRODUCT",
                "PRODUCT",
                event.getProductId(),
                "/vendor/products/" + event.getProductId()
        );
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onVendorStatusChanged(com.reco.productrecommendation.modules.vendor.domain.event.VendorStatusChangedEvent event) {
        Vendor vendor = vendorRepository.findById(event.getVendorId()).orElse(null);
        if (vendor == null) return;

        String message;
        String title;
        
        if (event.getNewStatus() == com.reco.productrecommendation.common.enums.VendorStatus.APPROVED) {
            title = "Compte vendeur approuvé";
            message = "Félicitations ! Votre compte vendeur a été approuvé. Vous pouvez maintenant commencer à vendre vos produits.";
        } else if (event.getNewStatus() == com.reco.productrecommendation.common.enums.VendorStatus.REJECTED) {
            title = "Compte vendeur rejeté";
            message = "Votre compte vendeur a été rejeté. Raison : " + (event.getRejectionReason() != null ? event.getRejectionReason() : "Non spécifiée");
        } else if (event.getNewStatus() == com.reco.productrecommendation.common.enums.VendorStatus.SUSPENDED) {
            title = "Compte vendeur suspendu";
            message = "Votre compte vendeur a été suspendu. Raison : " + (event.getRejectionReason() != null ? event.getRejectionReason() : "Non spécifiée");
        } else {
            title = "Statut de compte mis à jour";
            message = String.format("Votre statut de vendeur a changé : %s → %s", event.getPreviousStatus(), event.getNewStatus());
        }

        vendorNotificationService.createNotification(
                vendor,
                title,
                message,
                NotificationType.ACCOUNT,
                NotificationChannel.INTERNAL,
                "VIEW_VENDOR_PROFILE",
                "VENDOR",
                event.getVendorId(),
                "/vendor/profile"
        );
    }
}