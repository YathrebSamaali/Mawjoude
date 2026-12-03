package com.reco.productrecommendation.modules.logistics.service;

import com.reco.productrecommendation.modules.logistics.dto.HubReceptionRequest;
import com.reco.productrecommendation.modules.logistics.entity.HubReception;
import com.reco.productrecommendation.modules.logistics.entity.HubReceptionStatus;
import com.reco.productrecommendation.modules.logistics.repository.HubReceptionRepository;
import com.reco.productrecommendation.modules.order.entity.OrderItem;
import com.reco.productrecommendation.modules.order.entity.SellerOrder;
import com.reco.productrecommendation.modules.order.entity.SellerOrderStatus;
import com.reco.productrecommendation.modules.order.repository.SellerOrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class HubReceptionServiceTest {

    @Mock
    private HubReceptionRepository receptionRepository;

    @Mock
    private SellerOrderRepository sellerOrderRepository;

    @InjectMocks
    private HubReceptionService service;

    @Test
    void confirm_shouldRegisterPartialReceptionWithoutMarkingSellerOrderReceivedAtHub() {
        SellerOrder sellerOrder = new SellerOrder();
        sellerOrder.setStatus(SellerOrderStatus.SENT_TO_HUB);

        OrderItem item = new OrderItem();
        item.setQuantity(3);
        sellerOrder.getItems().add(item);

        when(sellerOrderRepository.findById(12L)).thenReturn(Optional.of(sellerOrder));
        when(receptionRepository.findBySellerOrderId(12L)).thenReturn(Optional.empty());
        when(receptionRepository.save(any(HubReception.class))).thenAnswer(invocation -> invocation.getArgument(0));

        HubReception reception = service.confirm(12L, 7L, new HubReceptionRequest(1, "Produit manquant"));

        assertThat(reception.getStatus()).isEqualTo(HubReceptionStatus.PARTIAL_RECEPTION);
        assertThat(reception.getQuantityExpected()).isEqualTo(3);
        assertThat(reception.getQuantityReceived()).isEqualTo(1);
        assertThat(sellerOrder.getStatus()).isEqualTo(SellerOrderStatus.SENT_TO_HUB);
        verify(sellerOrderRepository, never()).save(any(SellerOrder.class));
    }
}
