package com.reco.productrecommendation.modules.order.mapper;

import com.reco.productrecommendation.common.enums.OrderStatus;
import com.reco.productrecommendation.modules.order.dto.OrderDTO;
import com.reco.productrecommendation.modules.order.dto.OrderItemDTO;
import com.reco.productrecommendation.modules.order.dto.OrderResponseDTO;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.entity.SellerOrder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class OrderMapper {

    private final OrderItemMapper orderItemMapper;

    public OrderMapper(OrderItemMapper orderItemMapper) {
        this.orderItemMapper = orderItemMapper;
    }

    public OrderDTO toDTO(Order order) {
        if (order == null) {
            return null;
        }

        List<OrderItemDTO> itemDTOs = order.getItems() == null
                ? List.of()
                : order.getItems().stream()
                    .map(orderItemMapper::toDTO)
                    .toList();

        return new OrderDTO(
                order.getId(),
                order.getUser() != null ? order.getUser().getId() : null,
                itemDTOs,
                order.getSubtotal(),
                order.getDeliveryFee(),
                order.getTotal(),
                order.getStatus() != null ? order.getStatus().name() : null,
                order.getCreatedAt(),
                order.getUpdatedAt()
        );
    }

    public Order toEntity(OrderDTO dto) {
        if (dto == null) {
            return null;
        }

        Order order = new Order();
        order.setId(dto.id());
        order.setTotal(dto.total());

        if (dto.status() != null) {
            try {
                order.setStatus(OrderStatus.valueOf(dto.status()));
            } catch (IllegalArgumentException ex) {
                order.setStatus(OrderStatus.PENDING);
            }
        }

        return order;
    }

    public OrderResponseDTO toResponseDTO(Order order) {
        if (order == null) {
            return null;
        }

        List<OrderResponseDTO.OrderItemResponseDTO> itemResponses = order.getItems() == null
                ? List.of()
                : order.getItems().stream()
                    .filter(item -> item != null)
                    .map(item -> {
                        var product = item.getProduct();
                        return new OrderResponseDTO.OrderItemResponseDTO(
                            item.getId(),
                            product != null ? product.getId() : null,
                            product != null ? product.getName() : null,
                            item.getQuantity(),
                            item.getPrice() != null ? item.getPrice() : BigDecimal.ZERO,
                            item.getSubtotal() != null ? item.getSubtotal() : BigDecimal.ZERO,
                            item.getCommissionAmount() != null ? item.getCommissionAmount() : BigDecimal.ZERO,
                            item.getVendorNetAmount() != null ? item.getVendorNetAmount() : BigDecimal.ZERO,
                            item.getCommissionRate() != null ? item.getCommissionRate() : BigDecimal.ZERO
                        );
                    })
                    .toList();

        OrderResponseDTO.ShippingAddressResponseDTO shippingAddress = new OrderResponseDTO.ShippingAddressResponseDTO(
                order.getShippingAddress(),
                order.getShippingCity(),
                order.getShippingPostalCode(),
                order.getShippingCountry()
        );

        String customerName = null;
        if (order.getCustomerFirstName() != null || order.getCustomerLastName() != null) {
            customerName = String.format("%s %s", 
                    order.getCustomerFirstName() == null ? "" : order.getCustomerFirstName(),
                    order.getCustomerLastName() == null ? "" : order.getCustomerLastName()).trim();
        }

        List<OrderResponseDTO.SellerOrderResponseDTO> sellerOrderResponses;
        try {
            sellerOrderResponses = order.getSellerOrders() == null
                    ? List.of()
                    : order.getSellerOrders().stream()
                        .filter(so -> so != null)
                        .map(sellerOrder -> {
                            var sellerVendor = sellerOrder.getVendor();
                            return new OrderResponseDTO.SellerOrderResponseDTO(
                                sellerOrder.getId(),
                                sellerVendor != null ? sellerVendor.getId() : null,
                                sellerVendor != null ? sellerVendor.getBusinessName() : null,
                                sellerOrder.getStatus() != null ? sellerOrder.getStatus().name() : null
                            );
                        })
                        .toList();
        } catch (Exception e) {
            sellerOrderResponses = List.of();
        }

        com.reco.productrecommendation.modules.vendor.entity.Vendor vendor = null;
        try {
            vendor = order.getItems() == null ? null : order.getItems().stream()
                .map(item -> item.getProduct() != null ? item.getProduct().getVendor() : null)
                .filter(java.util.Objects::nonNull)
                .findFirst()
                .orElse(null);
        } catch (Exception e) {
            vendor = null;
        }

        return new OrderResponseDTO(
                order.getId(),
                order.getUser() != null ? order.getUser().getId() : null,
                order.getUser() != null ? order.getUser().getUsername() : null,
                order.getSubtotal() != null ? order.getSubtotal() : BigDecimal.ZERO,
                order.getDiscountAmount() != null ? order.getDiscountAmount() : BigDecimal.ZERO,
                order.getDeliveryFee() != null ? order.getDeliveryFee() : BigDecimal.ZERO,
                order.getTotal() != null ? order.getTotal() : BigDecimal.ZERO,
                order.getStatus() != null ? order.getStatus().name() : null,
                shippingAddress,
                order.getPaymentMethod(),
                order.getDeliveryMethod(),
                order.getPaymentStatus(),
                order.getCustomerEmail(),
                order.getCustomerPhone(),
                customerName,
                order.getTransactionReference(),
                order.getCreatedAt(),
                order.getUpdatedAt(),
                itemResponses,
                order.getTotalCommission() != null ? order.getTotalCommission() : BigDecimal.ZERO,
                order.getVendorNetTotal() != null ? order.getVendorNetTotal() : BigDecimal.ZERO,
                vendor != null ? vendor.getId() : null,
                vendor != null ? vendor.getBusinessName() : null,
                sellerOrderResponses
        );
    }

        public OrderResponseDTO toVendorResponseDTO(SellerOrder sellerOrder) {
        if (sellerOrder == null || sellerOrder.getOrder() == null) {
            return null;
        }

        Order order = sellerOrder.getOrder();
        List<OrderResponseDTO.OrderItemResponseDTO> itemResponses = sellerOrder.getItems().stream()
            .map(item -> new OrderResponseDTO.OrderItemResponseDTO(
                item.getId(),
                item.getProduct() != null ? item.getProduct().getId() : null,
                item.getProduct() != null ? item.getProduct().getName() : null,
                item.getQuantity(),
                item.getPrice(),
                item.getSubtotal(),
                item.getCommissionAmount(),
                item.getVendorNetAmount(),
                item.getCommissionRate()
            ))
            .toList();

        OrderResponseDTO.ShippingAddressResponseDTO shippingAddress = new OrderResponseDTO.ShippingAddressResponseDTO(
            order.getShippingAddress(), order.getShippingCity(), order.getShippingPostalCode(), order.getShippingCountry());
        String customerName = String.format("%s %s",
            order.getCustomerFirstName() == null ? "" : order.getCustomerFirstName(),
            order.getCustomerLastName() == null ? "" : order.getCustomerLastName()).trim();

        return new OrderResponseDTO(
            sellerOrder.getId(),
            order.getUser() != null ? order.getUser().getId() : null,
            order.getUser() != null ? order.getUser().getUsername() : null,
            sellerOrder.getSubtotal(),
            sellerOrder.getDiscountAmount(),
            BigDecimal.ZERO,
            sellerOrder.getSubtotal().subtract(sellerOrder.getDiscountAmount()),
            sellerOrder.getStatus().name(),
            shippingAddress,
            order.getPaymentMethod(),
            "hub_delivery",
            order.getPaymentStatus(),
            order.getCustomerEmail(),
            order.getCustomerPhone(),
            customerName,
            order.getTransactionReference(),
            sellerOrder.getCreatedAt(),
            sellerOrder.getUpdatedAt(),
            itemResponses,
            sellerOrder.getCommissionAmount(),
            sellerOrder.getVendorAmount(),
            sellerOrder.getVendor().getId(),
            sellerOrder.getVendor().getBusinessName(),
            List.of()
        );
        }
}
