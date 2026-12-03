package com.reco.productrecommendation.modules.order.mapper;

import com.reco.productrecommendation.modules.admin.controller.AdminOrderController;
import com.reco.productrecommendation.modules.admin.controller.AdminOrderController;
import com.reco.productrecommendation.modules.order.dto.OrderResponseDTO;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.entity.SellerOrder;
import com.reco.productrecommendation.modules.order.entity.SellerOrderStatus;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import org.junit.jupiter.api.Test;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.lang.reflect.AnnotatedElement;
import java.lang.reflect.Method;
import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class OrderMapperTest {

    @Test
    void toResponseDTO_shouldExposeSellerOrdersVendorAndPreparationStatus() {
        OrderMapper mapper = new OrderMapper(new OrderItemMapper());

        Order order = new Order();
        order.setId(42L);

        SellerOrder sellerOrder = new SellerOrder();
        sellerOrder.setId(7L);
        sellerOrder.setStatus(SellerOrderStatus.PREPARING);
        sellerOrder.setSubtotal(BigDecimal.valueOf(50));

        Vendor vendor = new Vendor();
        vendor.setId(11L);
        vendor.setBusinessName("Vendeur Ouest");
        sellerOrder.setVendor(vendor);

        sellerOrder.setOrder(order);
        order.setItems(List.of());
        order.getSellerOrders().add(sellerOrder);

        OrderResponseDTO dto = mapper.toResponseDTO(order);

        assertThat(dto).isNotNull();
        assertThat(dto.sellerOrders()).isNotNull();
        assertThat(dto.sellerOrders()).hasSize(1);
        assertThat(dto.sellerOrders().get(0).vendorId()).isEqualTo(11L);
        assertThat(dto.sellerOrders().get(0).vendorName()).isEqualTo("Vendeur Ouest");
        assertThat(dto.sellerOrders().get(0).status()).isEqualTo("PREPARING");
    }

    @Test
    void adminOrderController_shouldExposePatchStatusRoute() throws NoSuchMethodException {
        Method method = AdminOrderController.class.getMethod("updateOrderStatus", Long.class, String.class);
        PatchMapping patchMapping = method.getAnnotation(PatchMapping.class);

        assertThat(patchMapping).isNotNull();
        assertThat(patchMapping.value()).contains("/{id}/status");

        RequestParam requestParam = method.getParameters()[1].getAnnotation(RequestParam.class);
        assertThat(requestParam).isNotNull();
        assertThat(requestParam.name()).isEmpty();
    }
}
