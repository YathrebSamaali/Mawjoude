package com.reco.productrecommendation.modules.notification.listener;

import com.reco.productrecommendation.modules.notification.enums.NotificationChannel;
import com.reco.productrecommendation.modules.notification.enums.NotificationType;
import com.reco.productrecommendation.modules.notification.service.NotificationService;
import com.reco.productrecommendation.modules.order.domain.event.OrderCancelledEvent;
import com.reco.productrecommendation.modules.order.domain.event.OrderCreatedEvent;
import com.reco.productrecommendation.modules.order.domain.event.OrderStatusChangedEvent;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class UserNotificationEventListener {

    private final NotificationService notificationService;
    private final OrderRepository orderRepository;

    public UserNotificationEventListener(NotificationService notificationService,
                                         OrderRepository orderRepository) {
        this.notificationService = notificationService;
        this.orderRepository = orderRepository;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onOrderCreated(OrderCreatedEvent event) {
        String message = String.format("Votre commande #%s a été confirmée avec succès. Montant total : %s EUR pour %d article(s).",
                event.getOrderId(), event.getOrderTotal(), event.getItemCount());
        
        notificationService.createNotification(
                new com.reco.productrecommendation.modules.notification.dto.NotificationRequestDTO(
                        event.getUserId(),
                        "Commande confirmée",
                        message,
                        NotificationType.ORDER,
                        NotificationChannel.INTERNAL,
                        "VIEW_ORDER",
                        "ORDER",
                        event.getOrderId(),
                        "/orders/" + event.getOrderId()
                )
        );
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onOrderStatusChanged(OrderStatusChangedEvent event) {
        Order order = orderRepository.findById(event.getOrderId()).orElse(null);
        if (order == null || order.getUser() == null) return;

        String message = String.format("Votre commande #%s a changé de statut : %s → %s",
                event.getOrderId(), event.getPreviousStatus(), event.getNewStatus());
        
        notificationService.createNotification(
                new com.reco.productrecommendation.modules.notification.dto.NotificationRequestDTO(
                        order.getUser().getId(),
                        "Statut de commande mis à jour",
                        message,
                        NotificationType.ORDER,
                        NotificationChannel.INTERNAL,
                        "VIEW_ORDER",
                        "ORDER",
                        event.getOrderId(),
                        "/orders/" + event.getOrderId()
                )
        );
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onOrderCancelled(OrderCancelledEvent event) {
        Order order = orderRepository.findById(event.getOrderId()).orElse(null);
        if (order == null || order.getUser() == null) return;

        String message = String.format("Votre commande #%s a été annulée. Raison : %s",
                event.getOrderId(), event.getCancellationReason());
        
        notificationService.createNotification(
                new com.reco.productrecommendation.modules.notification.dto.NotificationRequestDTO(
                        order.getUser().getId(),
                        "Commande annulée",
                        message,
                        NotificationType.ORDER,
                        NotificationChannel.INTERNAL,
                        "VIEW_ORDER",
                        "ORDER",
                        event.getOrderId(),
                        "/orders/" + event.getOrderId()
                )
        );
    }
}
