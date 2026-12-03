package com.reco.productrecommendation.modules.admin.notification.listener;

import com.reco.productrecommendation.modules.admin.entity.Admin;
import com.reco.productrecommendation.modules.admin.notification.service.AdminNotificationService;
import com.reco.productrecommendation.modules.admin.repository.AdminRepository;
import com.reco.productrecommendation.modules.notification.enums.NotificationChannel;
import com.reco.productrecommendation.modules.notification.enums.NotificationType;
import com.reco.productrecommendation.modules.order.domain.event.OrderCancelledEvent;
import com.reco.productrecommendation.modules.order.domain.event.OrderCreatedEvent;
import com.reco.productrecommendation.modules.user.domain.event.UserCreatedEvent;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.util.List;

@Component
public class AdminNotificationEventListener {

    private final AdminNotificationService adminNotificationService;
    private final AdminRepository adminRepository;

    public AdminNotificationEventListener(AdminNotificationService adminNotificationService,
                                          AdminRepository adminRepository) {
        this.adminNotificationService = adminNotificationService;
        this.adminRepository = adminRepository;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onOrderCreated(OrderCreatedEvent event) {
        String message = String.format("Commande #%s passée pour %s EUR avec %d article(s)",
                event.getOrderId(), event.getOrderTotal(), event.getItemCount());
        List<Admin> activeAdmins = adminRepository.findAll().stream()
                .filter(Admin::getIsActive)
                .toList();
        
        for (Admin admin : activeAdmins) {
            adminNotificationService.createNotification(
                    admin,
                    "Nouvelle commande",
                    message,
                    NotificationType.ORDER,
                    NotificationChannel.INTERNAL,
                    "VIEW_ORDER",
                    "ORDER",
                    event.getOrderId(),
                    "/admin/orders/" + event.getOrderId()
            );
        }
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onOrderCancelled(OrderCancelledEvent event) {
        String message = String.format("Commande #%s annulée. Raison: %s",
                event.getOrderId(), event.getCancellationReason());
        List<Admin> activeAdmins = adminRepository.findAll().stream()
                .filter(Admin::getIsActive)
                .toList();
        
        for (Admin admin : activeAdmins) {
            adminNotificationService.createNotification(
                    admin,
                    "Commande annulée",
                    message,
                    NotificationType.ORDER,
                    NotificationChannel.INTERNAL,
                    "VIEW_ORDER",
                    "ORDER",
                    event.getOrderId(),
                    "/admin/orders/" + event.getOrderId()
            );
        }
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onUserCreated(UserCreatedEvent event) {
        String message = String.format("%s (%s) s'est inscrit.",
                event.getName(),
                event.getEmail());
        List<Admin> activeAdmins = adminRepository.findAll().stream()
                .filter(Admin::getIsActive)
                .toList();
        
        for (Admin admin : activeAdmins) {
            adminNotificationService.createNotification(
                    admin,
                    "Nouvel utilisateur inscrit",
                    message,
                    NotificationType.ACCOUNT,
                    NotificationChannel.INTERNAL,
                    "VIEW_USER",
                    "USER",
                    event.getUserId(),
                    "/admin/users/" + event.getUserId()
            );
        }
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onVendorRegistered(com.reco.productrecommendation.modules.vendor.domain.event.VendorRegisteredEvent event) {
        String message = String.format("Nouveau vendeur inscrit : %s (%s)",
                event.getBusinessName(),
                event.getEmail());
        List<Admin> activeAdmins = adminRepository.findAll().stream()
                .filter(Admin::getIsActive)
                .toList();
        
        for (Admin admin : activeAdmins) {
            adminNotificationService.createNotification(
                    admin,
                    "Nouveau vendeur inscrit",
                    message,
                    NotificationType.VENDOR,
                    NotificationChannel.INTERNAL,
                    "VIEW_VENDOR",
                    "VENDOR",
                    event.getVendorId(),
                    "/admin/vendors/" + event.getVendorId()
            );
        }
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onProductCreated(com.reco.productrecommendation.modules.product.domain.event.ProductCreatedEvent event) {
        String message = String.format("Nouveau produit créé : %s par vendeur #%s",
                event.getProductName(),
                event.getVendorId());
        List<Admin> activeAdmins = adminRepository.findAll().stream()
                .filter(Admin::getIsActive)
                .toList();
        
        for (Admin admin : activeAdmins) {
            adminNotificationService.createNotification(
                    admin,
                    "Nouveau produit créé",
                    message,
                    NotificationType.PRODUCT,
                    NotificationChannel.INTERNAL,
                    "VIEW_PRODUCT",
                    "PRODUCT",
                    event.getProductId(),
                    "/admin/products/" + event.getProductId()
            );
        }
    }
}
