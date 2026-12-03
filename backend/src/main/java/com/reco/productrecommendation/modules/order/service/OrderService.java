package com.reco.productrecommendation.modules.order.service;

import com.reco.productrecommendation.config.ShippingConfig;
import com.reco.productrecommendation.modules.cart.entity.CartItem;
import com.reco.productrecommendation.modules.cart.repository.CartItemRepository;
import com.reco.productrecommendation.modules.commission.service.CommissionService;
import com.reco.productrecommendation.modules.coupon.service.CouponService;
import com.reco.productrecommendation.modules.order.dto.MultiOrderResponseDTO;
import com.reco.productrecommendation.modules.order.dto.OrderCheckoutRequestDTO;
import com.reco.productrecommendation.modules.order.dto.OrderDTO;
import com.reco.productrecommendation.modules.order.dto.OrderItemDTO;
import com.reco.productrecommendation.modules.order.dto.OrderResponseDTO;
import com.reco.productrecommendation.modules.order.domain.event.OrderStatusChangedEvent;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.entity.OrderItem;
import com.reco.productrecommendation.modules.order.entity.SellerOrder;
import com.reco.productrecommendation.modules.order.entity.SellerOrderStatus;
import com.reco.productrecommendation.common.enums.OrderStatus;
import com.reco.productrecommendation.modules.order.exception.InsufficientStockException;
import com.reco.productrecommendation.modules.order.exception.InvalidOrderException;
import com.reco.productrecommendation.modules.order.exception.OrderNotFoundException;
import com.reco.productrecommendation.modules.order.mapper.OrderMapper;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.pricing.service.PriceCalculationService;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.stock.StockReservationService;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.time.LocalDateTime;

@Service
@Transactional
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepositoryPort userRepository;
    private final ProductRepository productRepository;
    private final OrderMapper orderMapper;
    private final ShippingConfig shippingConfig;
    private final CouponService couponService;
    private final CommissionService commissionService;
    private final PriceCalculationService priceCalculationService;
    private final StockReservationService stockReservationService;
    private final com.reco.productrecommendation.modules.order.repository.SellerOrderRepository sellerOrderRepository;
    private final ApplicationEventPublisher eventPublisher;

    public OrderService(OrderRepository orderRepository,
                        CartItemRepository cartItemRepository,
                        UserRepositoryPort userRepository,
                        ProductRepository productRepository,
                        OrderMapper orderMapper,
                        ShippingConfig shippingConfig,
                        CouponService couponService,
                        CommissionService commissionService,
                        PriceCalculationService priceCalculationService,
                        StockReservationService stockReservationService,
                        com.reco.productrecommendation.modules.order.repository.SellerOrderRepository sellerOrderRepository,
                        ApplicationEventPublisher eventPublisher) {
        this.orderRepository = orderRepository;
        this.cartItemRepository = cartItemRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderMapper = orderMapper;
        this.shippingConfig = shippingConfig;
        this.couponService = couponService;
        this.commissionService = commissionService;
        this.priceCalculationService = priceCalculationService;
        this.stockReservationService = stockReservationService;
        this.sellerOrderRepository = sellerOrderRepository;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public MultiOrderResponseDTO createOrderFromCart(Long userId, OrderCheckoutRequestDTO request) {
        User user = null;
        if (userId != null) {
            user = userRepository.findById(userId)
                    .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé avec l'ID: " + userId));
        }

        List<CartItem> cartItems = user != null ? cartItemRepository.findByUser(user) : List.of();
        List<OrderItemDTO> requestItems = request != null ? request.getItems() : List.of();

        boolean hasRequestItems = requestItems != null && !requestItems.isEmpty();
        if (!hasRequestItems && (cartItems == null || cartItems.isEmpty())) {
            throw InvalidOrderException.emptyCart();
        }

        // Keep the reference for clients and legacy records, but use Order as the aggregate root.
        String transactionReference = "TXN-" + System.currentTimeMillis() + "-" + (int)(Math.random() * 10000);

        Map<Long, List<OrderItemDTO>> itemsByVendor = new HashMap<>();

        if (hasRequestItems) {
            for (OrderItemDTO itemDTO : requestItems) {
                Product product = productRepository.findById(itemDTO.getProductId())
                        .orElseThrow(() -> new IllegalArgumentException("Produit non trouvé avec l'ID: " + itemDTO.getProductId()));
                
                Long vendorId = product.getVendor() != null ? product.getVendor().getId() : null;
                if (vendorId == null) {
                    throw new IllegalArgumentException("Le produit " + product.getName() + " n'est associé à aucun vendeur");
                }
                
                itemsByVendor.computeIfAbsent(vendorId, k -> new java.util.ArrayList<>()).add(itemDTO);
            }
        } else {
            for (CartItem cartItem : cartItems) {
                Product product = cartItem.getProduct();
                if (product == null) {
                    throw new IllegalStateException("Produit introuvable dans le panier");
                }
                
                Long vendorId = product.getVendor() != null ? product.getVendor().getId() : null;
                if (vendorId == null) {
                    throw new IllegalArgumentException("Le produit " + product.getName() + " n'est associé à aucun vendeur");
                }
                
                itemsByVendor.computeIfAbsent(vendorId, k -> new ArrayList<>())
                        .add(new OrderItemDTO(product.getId(), cartItem.getQuantity()));
            }
        }

        Order order = createGlobalOrder(user, request, itemsByVendor, transactionReference);

        if (user != null) {
            cartItemRepository.deleteByUser(user);
        }

        // Increment coupon usage if a coupon was applied
        if (request != null && request.getCouponCode() != null && !request.getCouponCode().trim().isEmpty()) {
            try {
                couponService.useCoupon(request.getCouponCode());
            } catch (Exception e) {
                // Log error but don't fail the order if coupon increment fails
                System.err.println("Failed to increment coupon usage: " + e.getMessage());
            }
        }

        return new MultiOrderResponseDTO(
                transactionReference,
                1,
                List.of(orderMapper.toResponseDTO(order)),
                order.getTotal()
        );
    }

    private Order createGlobalOrder(User user, OrderCheckoutRequestDTO request,
                                    Map<Long, List<OrderItemDTO>> itemsByVendor,
                                    String transactionReference) {
        Order order = new Order();
        order.setUser(user);
        order.setStatus(OrderStatus.PENDING);
        order.setPaymentStatus("PENDING");
        order.setTransactionReference(transactionReference);
        applyCheckoutDetails(order, user, request);

        BigDecimal requestedDiscount = request != null && request.getDiscountAmount() != null
                ? request.getDiscountAmount() : BigDecimal.ZERO;

        for (Map.Entry<Long, List<OrderItemDTO>> entry : itemsByVendor.entrySet()) {
            SellerOrder sellerOrder = new SellerOrder();
            sellerOrder.setStatus(SellerOrderStatus.PENDING);
            Product firstProduct = productRepository.findById(entry.getValue().get(0).getProductId())
                    .orElseThrow(() -> new IllegalArgumentException("Produit non trouvé"));
            sellerOrder.setVendor(firstProduct.getVendor());
            order.addSellerOrder(sellerOrder);

            for (OrderItemDTO itemDTO : entry.getValue()) {
                Product product = productRepository.findById(itemDTO.getProductId())
                        .orElseThrow(() -> new IllegalArgumentException("Produit non trouvé avec l'ID: " + itemDTO.getProductId()));
                validateProductQuantity(product, itemDTO.getQuantity());

                OrderItem orderItem = new OrderItem(order, product, itemDTO.getQuantity(),
                        priceCalculationService.calculateProductPrice(product));
                sellerOrder.addItem(orderItem);
                order.addItem(orderItem);
                commissionService.calculateCommission(orderItem, product.getVendor());
            }
        }

        BigDecimal globalSubtotal = order.getItems().stream()
                .map(OrderItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        for (SellerOrder sellerOrder : order.getSellerOrders()) {
            BigDecimal sellerDiscount = globalSubtotal.signum() == 0
                    ? BigDecimal.ZERO
                    : requestedDiscount.multiply(sellerOrderSubtotal(sellerOrder))
                        .divide(globalSubtotal, 2, java.math.RoundingMode.HALF_UP);
            finalizeSellerOrder(sellerOrder, sellerDiscount);
        }

        order.setDiscountAmount(requestedDiscount);
        order.calculateDeliveryFee(shippingConfig.getFreeThreshold(), shippingConfig.getDeliveryFee());
        order.recalculateTotal();
        commissionService.updateOrderCommissionTotals(order);

        Order savedOrder = orderRepository.save(order);
        for (OrderItem orderItem : savedOrder.getItems()) {
            commissionService.recordCommission(orderItem, savedOrder, orderItem.getProduct().getVendor());
        }
        for (OrderItem orderItem : savedOrder.getItems()) {
            stockReservationService.convertReservationToSale(orderItem.getProduct().getId(), orderItem.getQuantity());
        }
        return savedOrder;
    }

    private void applyCheckoutDetails(Order order, User user, OrderCheckoutRequestDTO request) {
        if (request != null) {
            order.setCustomerFirstName(request.getFirstName());
            order.setCustomerLastName(request.getLastName());
            order.setCustomerEmail(request.getEmail());
            order.setCustomerPhone(request.getPhone());
            order.setShippingAddress(request.getAddress());
            order.setShippingCity(request.getGovernorate());
            order.setShippingCountry("Tunisie");
            order.setPaymentMethod("cash_on_delivery");
            order.setDeliveryMethod(request.getDeliveryMethod() != null ? request.getDeliveryMethod() : "home_delivery");
            order.setCouponCode(request.getCouponCode());
        } else if (user != null) {
            order.setCustomerEmail(user.getEmail());
            order.setCustomerPhone(user.getPhoneNumber());
            order.setShippingAddress(user.getAddress());
            order.setShippingCountry("Tunisie");
            order.setPaymentMethod("cash_on_delivery");
            order.setDeliveryMethod("home_delivery");
        }
    }

    private void validateProductQuantity(Product product, int requestedQuantity) {
        if (!product.isAvailable()) {
            throw new IllegalArgumentException("Le produit '" + product.getName() + "' n'est pas disponible à la vente");
        }
        Integer stock = product.getStock();
        if (stock == null || stock <= 0) {
            throw InsufficientStockException.productOutOfStock(product.getName());
        }
        if (stock < requestedQuantity) {
            throw InsufficientStockException.forProduct(product.getName(), requestedQuantity, stock);
        }
    }

    private void finalizeSellerOrder(SellerOrder sellerOrder, BigDecimal requestedDiscount) {
        BigDecimal subtotal = sellerOrderSubtotal(sellerOrder);
        BigDecimal commission = sellerOrder.getItems().stream()
                .map(OrderItem::getCommissionAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal vendorAmount = sellerOrder.getItems().stream()
                .map(OrderItem::getVendorNetAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        sellerOrder.setSubtotal(subtotal);
        sellerOrder.setDiscountAmount(requestedDiscount);
        sellerOrder.setCommissionAmount(commission);
        sellerOrder.setVendorAmount(vendorAmount);
        sellerOrder.setCommissionRate(sellerOrder.getItems().isEmpty()
                ? BigDecimal.ZERO : sellerOrder.getItems().get(0).getCommissionRate());
    }

    private BigDecimal sellerOrderSubtotal(SellerOrder sellerOrder) {
        return sellerOrder.getItems().stream()
                .map(OrderItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private Order createOrderForVendor(User user, OrderCheckoutRequestDTO request, List<OrderItemDTO> items, Long vendorId, String transactionReference) {
        Order order = new Order();
        if (user != null) {
            order.setUser(user);
        }
        order.setStatus(OrderStatus.PENDING);
        order.setPaymentStatus("PENDING");
        order.setTransactionReference(transactionReference);

        if (request != null) {
            order.setCustomerFirstName(request.getFirstName());
            order.setCustomerLastName(request.getLastName());
            order.setCustomerEmail(request.getEmail());
            order.setCustomerPhone(request.getPhone());
            order.setShippingAddress(request.getAddress());
            order.setShippingCity(request.getGovernorate());
            order.setShippingPostalCode(null);
            order.setShippingCountry("Tunisie");
            order.setPaymentMethod("cash_on_delivery");
            order.setDeliveryMethod(request.getDeliveryMethod() != null ? request.getDeliveryMethod() : "home_delivery");
            order.setCouponCode(request.getCouponCode());
            order.setDiscountAmount(request.getDiscountAmount() != null ? request.getDiscountAmount() : BigDecimal.ZERO);
        } else if (user != null) {
            String userName = user.getName();
            String firstName = null;
            String lastName = null;
            if (userName != null && !userName.isBlank()) {
                String[] parts = userName.trim().split("\\s+", 2);
                firstName = parts[0];
                lastName = parts.length > 1 ? parts[1] : null;
            }

            order.setCustomerFirstName(firstName);
            order.setCustomerLastName(lastName);
            order.setCustomerEmail(user.getEmail());
            order.setCustomerPhone(user.getPhoneNumber());
            order.setShippingAddress(user.getAddress());
            order.setShippingCity(null);
            order.setShippingPostalCode(null);
            order.setShippingCountry("Tunisie");
            order.setPaymentMethod("cash_on_delivery");
            order.setDeliveryMethod("home_delivery");
        }

        for (OrderItemDTO itemDTO : items) {
            Product product = productRepository.findById(itemDTO.getProductId())
                    .orElseThrow(() -> new IllegalArgumentException("Produit non trouvé avec l'ID: " + itemDTO.getProductId()));

            // Check if product is available
            if (!product.isAvailable()) {
                throw new IllegalArgumentException("Le produit '" + product.getName() + "' n'est pas disponible à la vente");
            }

            Integer stock = product.getStock();
            int requestedQuantity = itemDTO.getQuantity();
            if (stock == null || stock <= 0) {
                throw InsufficientStockException.productOutOfStock(product.getName());
            }
            if (stock < requestedQuantity) {
                throw InsufficientStockException.forProduct(product.getName(), requestedQuantity, stock);
            }

            // Use calculated price from PriceCalculationService (includes active offers)
            BigDecimal itemPrice = priceCalculationService.calculateProductPrice(product);

            OrderItem orderItem = new OrderItem(order, product, requestedQuantity, itemPrice);
            order.addItem(orderItem);

            // Calculate commission for this order item
            Vendor vendor = product.getVendor();
            if (vendor != null) {
                commissionService.calculateCommission(orderItem, vendor);
            }
        }

        // Calculate delivery fee based on shipping configuration
        order.calculateDeliveryFee(shippingConfig.getFreeThreshold(), shippingConfig.getDeliveryFee());
        order.recalculateTotal();

        // Update order commission totals
        commissionService.updateOrderCommissionTotals(order);

        // Save the order first
        Order savedOrder = orderRepository.save(order);
        for (OrderItem orderItem : savedOrder.getItems()) {
            commissionService.recordCommission(orderItem, savedOrder, orderItem.getProduct().getVendor());
        }

        // Decrement stock for each product after order is saved
        for (OrderItem orderItem : savedOrder.getItems()) {
            stockReservationService.convertReservationToSale(orderItem.getProduct().getId(), orderItem.getQuantity());
        }

        return savedOrder;
    }

    private Order createOrderForVendorFromCart(User user, List<CartItem> cartItems, Long vendorId, String transactionReference) {
        Order order = new Order();
        if (user != null) {
            order.setUser(user);
        }
        order.setStatus(OrderStatus.PENDING);
        order.setPaymentStatus("PENDING");
        order.setTransactionReference(transactionReference);

        String firstName = null;
        String lastName = null;
        String email = null;
        String phone = null;
        String address = null;

        if (user != null) {
            String userName = user.getName();
            if (userName != null && !userName.isBlank()) {
                String[] parts = userName.trim().split("\\s+", 2);
                firstName = parts[0];
                lastName = parts.length > 1 ? parts[1] : null;
            }
            email = user.getEmail();
            phone = user.getPhoneNumber();
            address = user.getAddress();
        }

        order.setCustomerFirstName(firstName);
        order.setCustomerLastName(lastName);
        order.setCustomerEmail(email);
        order.setCustomerPhone(phone);
        order.setShippingAddress(address);
        order.setShippingCity(null);
        order.setShippingPostalCode(null);
        order.setShippingCountry(null);
        order.setPaymentMethod("card");
        order.setDeliveryMethod("standard");

        for (CartItem cartItem : cartItems) {
            Product product = cartItem.getProduct();
            if (product == null) {
                throw new IllegalStateException("Produit introuvable dans le panier");
            }

            // Check if product is available
            if (!product.isAvailable()) {
                throw new IllegalArgumentException("Le produit '" + product.getName() + "' n'est pas disponible à la vente");
            }

            int requestedQuantity = cartItem.getQuantity();
            Integer stock = product.getStock();
            if (stock == null || stock <= 0) {
                throw InsufficientStockException.productOutOfStock(product.getName());
            }
            if (stock < requestedQuantity) {
                throw InsufficientStockException.forProduct(product.getName(), requestedQuantity, stock);
            }

            // Use calculated price from PriceCalculationService (includes active offers)
            BigDecimal itemPrice = priceCalculationService.calculateProductPrice(product);
            
            OrderItem orderItem = new OrderItem(order, product, requestedQuantity, itemPrice);
            order.addItem(orderItem);
            
            // Calculate commission for this order item
            Vendor vendor = product.getVendor();
            if (vendor != null) {
                commissionService.calculateCommission(orderItem, vendor);
            }
        }

        // Calculate delivery fee based on shipping configuration
        order.calculateDeliveryFee(shippingConfig.getFreeThreshold(), shippingConfig.getDeliveryFee());
        order.recalculateTotal();

        // Update order commission totals
        commissionService.updateOrderCommissionTotals(order);

        // Save the order first
        Order savedOrder = orderRepository.save(order);
        for (OrderItem orderItem : savedOrder.getItems()) {
            commissionService.recordCommission(orderItem, savedOrder, orderItem.getProduct().getVendor());
        }

        // Decrement stock for each product after order is saved
        for (OrderItem orderItem : savedOrder.getItems()) {
            stockReservationService.convertReservationToSale(orderItem.getProduct().getId(), orderItem.getQuantity());
        }

        return savedOrder;
    }

    @Transactional
    public OrderResponseDTO createOrder(Long userId, List<OrderItemDTO> items) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé avec l'ID: " + userId));

        if (items == null || items.isEmpty()) {
            throw InvalidOrderException.emptyCart();
        }

        Order order = new Order();
        order.setUser(user);
        order.setStatus(OrderStatus.PENDING);

        for (OrderItemDTO itemDTO : items) {
            Product product = productRepository.findById(itemDTO.getProductId())
                    .orElseThrow(() -> new IllegalArgumentException("Produit non trouvé avec l'ID: " + itemDTO.getProductId()));

            Integer stock = product.getStock();
            if (stock == null || stock <= 0) {
                throw InsufficientStockException.productOutOfStock(product.getName());
            }
            if (stock < itemDTO.getQuantity()) {
                throw InsufficientStockException.forProduct(product.getName(), itemDTO.getQuantity(), stock);
            }

            OrderItem orderItem = new OrderItem(order, product, itemDTO.getQuantity(), product.getPrice());
            order.addItem(orderItem);
            // Stock will be deducted when order is confirmed, not when created
        }

        Order savedOrder = orderRepository.save(order);
        return orderMapper.toResponseDTO(savedOrder);
    }

    @Transactional(readOnly = true)
    public OrderResponseDTO getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> OrderNotFoundException.byId(id));
        return orderMapper.toResponseDTO(order);
    }

    @Transactional(readOnly = true)
    public Page<OrderResponseDTO> getUserOrders(Long userId, Pageable pageable) {
        if (!userRepository.existsById(userId)) {
            throw new IllegalArgumentException("Utilisateur non trouvé avec l'ID: " + userId);
        }

        return orderRepository.findByUser_Id(userId, pageable)
                .map(orderMapper::toResponseDTO);
    }

    @Transactional(readOnly = true)
    public Page<OrderResponseDTO> getAllOrders(Pageable pageable) {
        return orderRepository.findAll(pageable)
                .map(orderMapper::toResponseDTO);
    }

    @Transactional
    public OrderResponseDTO updateOrderStatus(Long id, String status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> OrderNotFoundException.byId(id));
        OrderStatus previousStatus = order.getStatus();

        OrderStatus newStatus;
        try {
            newStatus = OrderStatus.fromValue(status);
        } catch (IllegalArgumentException ex) {
            throw InvalidOrderException.invalidStatus(status);
        }

        order.setStatus(newStatus);
        order.setUpdatedAt(java.time.LocalDateTime.now());
        Order savedOrder = orderRepository.save(order);
        if (previousStatus != newStatus) {
            eventPublisher.publishEvent(new OrderStatusChangedEvent(
                savedOrder.getId(), previousStatus, newStatus, savedOrder.getUpdatedAt()));
        }
        return orderMapper.toResponseDTO(savedOrder);
    }

    @Transactional
    public void cancelOrder(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> OrderNotFoundException.byId(id));

        if (order.getStatus() == OrderStatus.DELIVERED || order.getStatus() == OrderStatus.COMPLETED) {
            throw InvalidOrderException.cannotCancelOrder(order.getStatus().name());
        }

        OrderStatus oldStatus = order.getStatus();
        order.setStatus(OrderStatus.CANCELLED);
        order.setUpdatedAt(java.time.LocalDateTime.now());
        
        // Restore stock only if order was confirmed (stock was deducted on confirmation)
        if (oldStatus == OrderStatus.CONFIRMED || oldStatus == OrderStatus.PROCESSING || oldStatus == OrderStatus.SHIPPED) {
            for (OrderItem orderItem : order.getItems()) {
                Product product = productRepository.findById(orderItem.getProduct().getId())
                        .orElse(null);
                if (product != null) {
                    product.setStock(product.getStock() + orderItem.getQuantity());
                    productRepository.save(product);
                }
            }
        }
        
        // Handle commission refund for cancelled orders
        commissionService.refundCommission(order);
        
        orderRepository.save(order);
    }

    @Transactional
    public void deleteOrder(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> OrderNotFoundException.byId(id));
        orderRepository.delete(order);
    }

    @Transactional(readOnly = true)
    public BigDecimal getOrderTotal(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> OrderNotFoundException.byId(id));
        return order.getTotal();
    }

    @Transactional(readOnly = true)
    public long getUserOrderCount(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new IllegalArgumentException("Utilisateur non trouvé avec l'ID: " + userId);
        }
        return orderRepository.countByUser_Id(userId);
    }

    @Transactional(readOnly = true)
    public Page<OrderResponseDTO> getVendorOrders(Long vendorId, Pageable pageable) {
        return sellerOrderRepository.findAllByVendorId(vendorId, pageable)
                .map(orderMapper::toVendorResponseDTO);
    }

    @Transactional(readOnly = true)
    public OrderResponseDTO getVendorOrder(Long sellerOrderId, Long vendorId) {
        return sellerOrderRepository.findByIdAndVendorId(sellerOrderId, vendorId)
                .map(orderMapper::toVendorResponseDTO)
                .orElseThrow(() -> OrderNotFoundException.byId(sellerOrderId));
    }

    @Transactional
    public OrderResponseDTO updateSellerOrderStatus(Long sellerOrderId, String status, Long vendorId) {
        SellerOrder sellerOrder = sellerOrderRepository.findByIdAndVendorId(sellerOrderId, vendorId)
                .orElseThrow(() -> OrderNotFoundException.byId(sellerOrderId));
        SellerOrderStatus nextStatus;
        try {
            nextStatus = SellerOrderStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Statut SellerOrder invalide: " + status);
        }

        SellerOrderStatus currentStatus = sellerOrder.getStatus();
        if (!isAllowedVendorTransition(currentStatus, nextStatus)) {
            throw new IllegalArgumentException("Transition SellerOrder interdite: " + currentStatus + " -> " + nextStatus);
        }
        sellerOrder.setStatus(nextStatus);
        if (nextStatus == SellerOrderStatus.SENT_TO_HUB) {
            sellerOrder.setSentToHubAt(LocalDateTime.now());
        }
        return orderMapper.toVendorResponseDTO(sellerOrderRepository.save(sellerOrder));
    }

    private boolean isAllowedVendorTransition(SellerOrderStatus current, SellerOrderStatus next) {
        return (current == SellerOrderStatus.PENDING && next == SellerOrderStatus.PREPARING)
                || (current == SellerOrderStatus.PREPARING && next == SellerOrderStatus.READY_FOR_HUB)
                || (current == SellerOrderStatus.READY_FOR_HUB && next == SellerOrderStatus.SENT_TO_HUB)
                || current == next;
    }
}
