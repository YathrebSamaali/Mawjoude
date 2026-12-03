package com.reco.productrecommendation.modules.logistics.service;

import com.reco.productrecommendation.modules.logistics.dto.HubReceptionRequest;
import com.reco.productrecommendation.modules.logistics.entity.HubReception;
import com.reco.productrecommendation.modules.logistics.entity.HubReceptionStatus;
import com.reco.productrecommendation.modules.logistics.repository.HubReceptionRepository;
import com.reco.productrecommendation.modules.order.entity.SellerOrder;
import com.reco.productrecommendation.modules.order.entity.SellerOrderStatus;
import com.reco.productrecommendation.modules.order.exception.OrderNotFoundException;
import com.reco.productrecommendation.modules.order.repository.SellerOrderRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@Transactional
public class HubReceptionService {

    private final HubReceptionRepository receptionRepository;
    private final SellerOrderRepository sellerOrderRepository;

    public HubReceptionService(HubReceptionRepository receptionRepository,
                               SellerOrderRepository sellerOrderRepository) {
        this.receptionRepository = receptionRepository;
        this.sellerOrderRepository = sellerOrderRepository;
    }

    @Transactional(readOnly = true)
    public Page<HubReception> list(Pageable pageable) {
        return receptionRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    @Transactional(readOnly = true)
    public HubReception getBySellerOrder(Long sellerOrderId) {
        return receptionRepository.findBySellerOrderId(sellerOrderId)
                .orElseThrow(() -> OrderNotFoundException.byId(sellerOrderId));
    }

    public HubReception confirm(Long sellerOrderId, Long adminId, HubReceptionRequest request) {
        SellerOrder sellerOrder = sellerOrderRepository.findById(sellerOrderId)
                .orElseThrow(() -> OrderNotFoundException.byId(sellerOrderId));

        if (sellerOrder.getStatus() != SellerOrderStatus.SENT_TO_HUB
                && sellerOrder.getStatus() != SellerOrderStatus.READY_FOR_HUB) {
            throw new IllegalArgumentException("La SellerOrder doit être envoyée ou prête pour le hub");
        }

        int expected = sellerOrder.getItems().stream().mapToInt(item -> item.getQuantity()).sum();
        int received = request.quantityReceived();
        if (received < 0 || received > expected) {
            throw new IllegalArgumentException("Réception incorrecte: attendu=" + expected + ", reçu=" + received);
        }

        HubReception reception = receptionRepository.findBySellerOrderId(sellerOrderId)
                .orElseGet(HubReception::new);
        LocalDateTime receivedAt = LocalDateTime.now();
        reception.setSellerOrder(sellerOrder);
        reception.setReceivedBy(adminId);
        reception.setReceivedAt(receivedAt);
        reception.setQuantityExpected(expected);
        reception.setQuantityReceived(received);
        reception.setNotes(request.notes());

        if (received == expected) {
            reception.setStatus(HubReceptionStatus.RECEIVED);
            sellerOrder.setStatus(SellerOrderStatus.RECEIVED_AT_HUB);
            sellerOrder.setReceivedAtHubAt(receivedAt);
            sellerOrderRepository.save(sellerOrder);
        } else {
            reception.setStatus(HubReceptionStatus.PARTIAL_RECEPTION);
        }

        return receptionRepository.save(reception);
    }

    @Transactional(readOnly = true)
    public boolean isOrderReadyForDelivery(Long orderId) {
        return sellerOrderRepository.countByOrderId(orderId) > 0
                && sellerOrderRepository.countByOrderIdAndStatus(orderId, SellerOrderStatus.RECEIVED_AT_HUB)
                == sellerOrderRepository.countByOrderId(orderId);
    }
}