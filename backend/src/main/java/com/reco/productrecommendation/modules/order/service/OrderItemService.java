package com.reco.productrecommendation.modules.order.service;

import com.reco.productrecommendation.modules.order.dto.OrderItemDTO;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.entity.OrderItem;
import com.reco.productrecommendation.modules.order.mapper.OrderItemMapper;
import com.reco.productrecommendation.modules.order.repository.OrderItemRepository;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class OrderItemService {

    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;
    private final OrderItemMapper orderItemMapper;

    public OrderItemService(OrderItemRepository orderItemRepository,
                            ProductRepository productRepository,
                            OrderItemMapper orderItemMapper) {
        this.orderItemRepository = orderItemRepository;
        this.productRepository = productRepository;
        this.orderItemMapper = orderItemMapper;
    }

    public OrderItem createOrderItem(Order order, Long productId, int quantity) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Produit non trouvé avec l'ID: " + productId));

        if (quantity <= 0) {
            throw new IllegalArgumentException("La quantité doit être supérieure à 0");
        }

        OrderItem orderItem = new OrderItem(order, product, quantity, product.getPrice());
        return orderItemRepository.save(orderItem);
    }

    @Transactional(readOnly = true)
    public OrderItemDTO getOrderItemById(Long id) {
        OrderItem orderItem = orderItemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Article de commande non trouvé avec l'ID: " + id));
        return orderItemMapper.toDTO(orderItem);
    }

    @Transactional(readOnly = true)
    public List<OrderItemDTO> getOrderItems(Long orderId) {
        return orderItemRepository.findByOrder_Id(orderId).stream()
                .map(orderItemMapper::toDTO)
                .collect(Collectors.toList());
    }

    public OrderItemDTO updateOrderItem(Long id, int quantity) {
        OrderItem orderItem = orderItemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Article de commande non trouvé avec l'ID: " + id));

        if (quantity <= 0) {
            throw new IllegalArgumentException("La quantité doit être supérieure à 0");
        }

        orderItem.setQuantity(quantity);
        OrderItem updatedItem = orderItemRepository.save(orderItem);
        return orderItemMapper.toDTO(updatedItem);
    }

    public void deleteOrderItem(Long id) {
        OrderItem orderItem = orderItemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Article de commande non trouvé avec l'ID: " + id));
        orderItemRepository.delete(orderItem);
    }
}
