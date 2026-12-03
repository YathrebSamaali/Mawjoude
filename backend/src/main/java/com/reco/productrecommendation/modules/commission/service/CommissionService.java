package com.reco.productrecommendation.modules.commission.service;

import com.reco.productrecommendation.modules.commission.entity.CommissionHistory;
import com.reco.productrecommendation.modules.commission.entity.PlatformCommissionConfig;
import com.reco.productrecommendation.modules.commission.entity.VendorPayment;
import com.reco.productrecommendation.modules.commission.repository.CommissionHistoryRepository;
import com.reco.productrecommendation.modules.commission.repository.PlatformCommissionConfigRepository;
import com.reco.productrecommendation.modules.commission.repository.VendorPaymentRepository;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.entity.OrderItem;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@Transactional
public class CommissionService {

    private final PlatformCommissionConfigRepository configRepository;
    private final CommissionHistoryRepository historyRepository;
    private final VendorPaymentRepository paymentRepository;

    public CommissionService(PlatformCommissionConfigRepository configRepository,
                            CommissionHistoryRepository historyRepository,
                            VendorPaymentRepository paymentRepository) {
        this.configRepository = configRepository;
        this.historyRepository = historyRepository;
        this.paymentRepository = paymentRepository;
    }

    public BigDecimal getActiveCommissionRate() {
        return configRepository.findByIsActiveTrue()
                .map(PlatformCommissionConfig::getCommissionRate)
                .orElse(BigDecimal.valueOf(10.00));
    }

    public void calculateCommission(OrderItem orderItem, Vendor vendor) {
        BigDecimal commissionRate = vendor.getCommissionRate() != null && vendor.getCommissionRate().compareTo(BigDecimal.ZERO) > 0
                ? vendor.getCommissionRate()
                : getActiveCommissionRate();

        BigDecimal grossAmount = orderItem.getSubtotal();
        BigDecimal commissionAmount = grossAmount.multiply(commissionRate)
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal vendorNetAmount = grossAmount.subtract(commissionAmount);

        orderItem.setCommissionAmount(commissionAmount);
        orderItem.setVendorNetAmount(vendorNetAmount);
        orderItem.setCommissionRate(commissionRate);
    }

    public void recordCommission(OrderItem orderItem, Order order, Vendor vendor) {
        if (vendor == null) {
            return;
        }
        BigDecimal commissionRate = orderItem.getCommissionRate();
        BigDecimal commissionAmount = orderItem.getCommissionAmount();
        BigDecimal grossAmount = orderItem.getSubtotal();
        BigDecimal vendorNetAmount = orderItem.getVendorNetAmount();
        CommissionHistory history = new CommissionHistory(
                order, orderItem, vendor, grossAmount, commissionRate, commissionAmount, vendorNetAmount
        );
        historyRepository.save(history);
    }

    public void updateOrderCommissionTotals(Order order) {
        BigDecimal totalCommission = order.getItems().stream()
                .map(OrderItem::getCommissionAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal vendorNetTotal = order.getItems().stream()
                .map(OrderItem::getVendorNetAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        order.setTotalCommission(totalCommission);
        order.setVendorNetTotal(vendorNetTotal);
    }

    public void createVendorPayment(Order order, Vendor vendor) {
        BigDecimal totalCommission = order.getTotalCommission();
        BigDecimal vendorNetAmount = order.getVendorNetTotal();
        BigDecimal totalAmount = order.getTotal();

        VendorPayment payment = new VendorPayment(
                vendor, order, totalAmount, totalCommission, vendorNetAmount
        );
        paymentRepository.save(payment);
    }

    public List<CommissionHistory> getVendorCommissionHistory(Long vendorId) {
        return historyRepository.findByVendorId(vendorId);
    }

    public List<VendorPayment> getVendorPayments(Long vendorId) {
        return paymentRepository.findByVendorId(vendorId);
    }

    public BigDecimal getTotalCommissionByVendor(Long vendorId) {
        return historyRepository.findByVendorId(vendorId).stream()
                .map(CommissionHistory::getCommissionAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public void refundCommission(Order order) {
        // Update commission history status to REFUNDED for this order
        historyRepository.findByOrderId(order.getId()).forEach(history -> {
            if (!"REFUNDED".equals(history.getPaymentStatus())) {
                history.setPaymentStatus("REFUNDED");
                history.setRefundedAt(java.time.LocalDateTime.now());
                historyRepository.save(history);
            }
        });

        // Update vendor payments status to CANCELLED
        paymentRepository.findByVendorId(
            order.getItems().get(0).getProduct().getVendor().getId()
        ).stream()
            .filter(payment -> payment.getOrder().getId().equals(order.getId()))
            .forEach(payment -> {
                if (!"CANCELLED".equals(payment.getPaymentStatus())) {
                    payment.setPaymentStatus("CANCELLED");
                    paymentRepository.save(payment);
                }
            });
    }
}
