package com.reco.productrecommendation.modules.logistics.service;

import com.reco.productrecommendation.modules.logistics.entity.Delivery;
import com.reco.productrecommendation.modules.logistics.entity.DeliveryCompany;
import com.reco.productrecommendation.modules.logistics.entity.DeliveryStatus;
import com.reco.productrecommendation.modules.logistics.provider.DeliveryProvider;
import com.reco.productrecommendation.modules.logistics.repository.DeliveryCompanyRepository;
import com.reco.productrecommendation.modules.logistics.repository.DeliveryEventRepository;
import com.reco.productrecommendation.modules.logistics.repository.DeliveryRepository;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DeliveryServiceTest {
    @Mock private DeliveryRepository deliveryRepository;
    @Mock private DeliveryCompanyRepository companyRepository;
    @Mock private OrderRepository orderRepository;
    @Mock private HubReceptionService hubReceptionService;
    @Mock private DeliveryProvider deliveryProvider;
    @Mock private DeliveryEventRepository eventRepository;

    @InjectMocks private DeliveryService deliveryService;

    @Test
    void shouldAssignCarrierToExistingDelivery() {
        Delivery delivery = new Delivery();
        DeliveryCompany company = new DeliveryCompany();
        company.setId(12L);
        company.setName("Chronopost");

        when(deliveryRepository.findById(7L)).thenReturn(Optional.of(delivery));
        when(companyRepository.findByIdAndActiveTrue(12L)).thenReturn(Optional.of(company));
        when(deliveryRepository.save(delivery)).thenReturn(delivery);

        Delivery saved = deliveryService.assignCarrier(7L, 12L);

        assertThat(saved).isSameAs(delivery);
        assertThat(delivery.getDeliveryCompany()).isSameAs(company);
        verify(deliveryRepository).save(delivery);
    }

    @Test
    void shouldReturnOnlyFailedDeliveries() {
        Delivery failed = new Delivery();
        failed.setStatus(DeliveryStatus.FAILED);

        when(deliveryRepository.findAllByStatusOrderByCreatedAtDesc(eq(DeliveryStatus.FAILED), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(failed)));

        Page<Delivery> result = deliveryService.listFailed(Pageable.unpaged());

        assertThat(result.getContent()).hasSize(1);
        assertThat(result.getContent().getFirst().getStatus()).isEqualTo(DeliveryStatus.FAILED);
    }

    @Test
    void shouldMarkDeliveryAsReturnedAndPersistOrder() {
        Delivery delivery = new Delivery();
        delivery.setStatus(DeliveryStatus.IN_TRANSIT);
        Order order = new Order();
        delivery.setOrder(order);

        when(deliveryRepository.findById(9L)).thenReturn(Optional.of(delivery));
        when(deliveryRepository.save(delivery)).thenReturn(delivery);
        when(orderRepository.save(order)).thenReturn(order);

        Delivery returned = deliveryService.markReturned(9L);

        assertThat(returned.getStatus()).isEqualTo(DeliveryStatus.RETURNED);
        assertThat(order.getStatus()).isEqualTo(com.reco.productrecommendation.common.enums.OrderStatus.RETURNED);
        verify(deliveryRepository).save(delivery);
        verify(orderRepository).save(order);
    }
}
