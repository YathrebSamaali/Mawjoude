package com.reco.productrecommendation.modules.order.mapper;

import com.reco.productrecommendation.modules.order.dto.OrderItemDTO;
import com.reco.productrecommendation.modules.order.entity.OrderItem;
import org.springframework.stereotype.Component;

@Component
public class OrderItemMapper {

    public OrderItemDTO toDTO(OrderItem orderItem) {
        if (orderItem == null) {
            return null;
        }

        return new OrderItemDTO(
                orderItem.getProduct() != null ? orderItem.getProduct().getId() : null,
                orderItem.getQuantity()
        );
    }

    public OrderItem toEntity(OrderItemDTO dto) {
        if (dto == null) {
            return null;
        }

        OrderItem orderItem = new OrderItem();
        orderItem.setQuantity(dto.getQuantity());
        return orderItem;
    }
}
