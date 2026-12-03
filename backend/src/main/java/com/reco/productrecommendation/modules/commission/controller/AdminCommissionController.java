package com.reco.productrecommendation.modules.commission.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.commission.dto.CommissionConfigDTO;
import com.reco.productrecommendation.modules.commission.dto.CommissionStatsDTO;
import com.reco.productrecommendation.modules.commission.dto.VendorCommissionDTO;
import com.reco.productrecommendation.modules.commission.entity.PlatformCommissionConfig;
import com.reco.productrecommendation.modules.commission.entity.VendorPayment;
import com.reco.productrecommendation.modules.commission.service.CommissionService;
import com.reco.productrecommendation.modules.commission.repository.CommissionHistoryRepository;
import com.reco.productrecommendation.modules.commission.repository.PlatformCommissionConfigRepository;
import com.reco.productrecommendation.modules.commission.repository.VendorPaymentRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/commission")
@Tag(name = "Admin Commission Management", description = "Gestion des commissions par l'Admin")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminCommissionController {

    private final PlatformCommissionConfigRepository configRepository;
    private final CommissionService commissionService;
    private final CommissionHistoryRepository historyRepository;
    private final VendorPaymentRepository paymentRepository;

    public AdminCommissionController(PlatformCommissionConfigRepository configRepository,
                                    CommissionService commissionService,
                                    CommissionHistoryRepository historyRepository,
                                    VendorPaymentRepository paymentRepository) {
        this.configRepository = configRepository;
        this.commissionService = commissionService;
        this.historyRepository = historyRepository;
        this.paymentRepository = paymentRepository;
    }

    @GetMapping("/config")
    @Operation(summary = "Récupérer la configuration de commission active")
    public ResponseEntity<ApiResponse<CommissionConfigDTO>> getActiveConfig() {
        PlatformCommissionConfig config = configRepository.findByIsActiveTrue()
                .orElseThrow(() -> new RuntimeException("Configuration de commission non trouvée"));
        
        CommissionConfigDTO dto = new CommissionConfigDTO(
                config.getId(),
                config.getCommissionRate(),
                config.getDescription(),
                config.getIsActive()
        );
        
        return ResponseEntity.ok(ApiResponse.success(dto, "Configuration récupérée"));
    }

    @PutMapping("/config/{id}")
    @Operation(summary = "Mettre à jour la configuration de commission")
    public ResponseEntity<ApiResponse<CommissionConfigDTO>> updateConfig(
            @PathVariable Long id,
            @RequestBody CommissionConfigDTO dto) {
        
        PlatformCommissionConfig config = configRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Configuration non trouvée avec l'ID: " + id));
        
        config.setCommissionRate(dto.getCommissionRate());
        config.setDescription(dto.getDescription());
        config.setIsActive(dto.getIsActive());
        
        PlatformCommissionConfig saved = configRepository.save(config);
        
        CommissionConfigDTO responseDTO = new CommissionConfigDTO(
                saved.getId(),
                saved.getCommissionRate(),
                saved.getDescription(),
                saved.getIsActive()
        );
        
        return ResponseEntity.ok(ApiResponse.success(responseDTO, "Configuration mise à jour"));
    }

    @GetMapping("/stats")
    @Operation(summary = "Récupérer les statistiques globales de commission")
    public ResponseEntity<ApiResponse<CommissionStatsDTO>> getCommissionStats() {
        BigDecimal totalCommission = historyRepository.findAll().stream()
                .map(com.reco.productrecommendation.modules.commission.entity.CommissionHistory::getCommissionAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal totalVendorPayments = paymentRepository.findByPaymentStatus("PAID").stream()
                .map(com.reco.productrecommendation.modules.commission.entity.VendorPayment::getVendorNetAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal totalRevenue = historyRepository.findAll().stream()
                .map(com.reco.productrecommendation.modules.commission.entity.CommissionHistory::getGrossAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        Long totalOrders = (long) historyRepository.findAll().size();
        Long totalVendors = historyRepository.findAll().stream()
                .map(h -> h.getVendor().getId())
                .distinct()
                .count();
        
        BigDecimal averageCommissionRate = configRepository.findByIsActiveTrue()
                .map(PlatformCommissionConfig::getCommissionRate)
                .orElse(BigDecimal.valueOf(10.00));
        
        CommissionStatsDTO stats = new CommissionStatsDTO(
                totalRevenue,
                totalCommission,
                totalVendorPayments,
                totalOrders,
                totalVendors,
                averageCommissionRate
        );
        
        return ResponseEntity.ok(ApiResponse.success(stats, "Statistiques récupérées"));
    }

    @GetMapping("/vendors")
    @Operation(summary = "Récupérer les commissions par Vendor")
    public ResponseEntity<ApiResponse<Page<VendorCommissionDTO>>> getCommissionsByVendor(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        List<com.reco.productrecommendation.modules.commission.entity.CommissionHistory> allHistory = historyRepository.findAll();
        
        List<VendorCommissionDTO> vendorCommissions = allHistory.stream()
                .collect(Collectors.groupingBy(h -> h.getVendor().getId()))
                .entrySet().stream()
                .map(entry -> {
                    Long vendorId = entry.getKey();
                    List<com.reco.productrecommendation.modules.commission.entity.CommissionHistory> vendorHistory = entry.getValue();
                    
                    BigDecimal grossRevenue = vendorHistory.stream()
                            .map(com.reco.productrecommendation.modules.commission.entity.CommissionHistory::getGrossAmount)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    
                    BigDecimal totalCommission = vendorHistory.stream()
                            .map(com.reco.productrecommendation.modules.commission.entity.CommissionHistory::getCommissionAmount)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    
                    BigDecimal netRevenue = vendorHistory.stream()
                            .map(com.reco.productrecommendation.modules.commission.entity.CommissionHistory::getVendorNetAmount)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    
                    Long orderCount = (long) vendorHistory.size();
                    
                    String vendorName = vendorHistory.get(0).getVendor().getBusinessName();
                    BigDecimal commissionRate = vendorHistory.get(0).getCommissionRate();
                    
                    java.time.LocalDateTime lastSaleDate = vendorHistory.stream()
                            .map(com.reco.productrecommendation.modules.commission.entity.CommissionHistory::getCreatedAt)
                            .max(java.time.LocalDateTime::compareTo)
                            .orElse(null);
                    
                    return new VendorCommissionDTO(
                            vendorId, vendorName, grossRevenue, totalCommission, 
                            netRevenue, orderCount, commissionRate, lastSaleDate
                    );
                })
                .collect(Collectors.toList());
        
        // Manual pagination for the aggregated data
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), vendorCommissions.size());
        List<VendorCommissionDTO> pageContent = vendorCommissions.subList(start, end);
        
        Page<VendorCommissionDTO> vendorPage = new org.springframework.data.domain.PageImpl<>(pageContent, pageable, vendorCommissions.size());
        return ResponseEntity.ok(ApiResponse.success(vendorPage, "Commissions par Vendor récupérées"));
    }

    @GetMapping("/payments")
    @Operation(summary = "Récupérer les paiements vendors côté admin")
    public ResponseEntity<ApiResponse<Page<VendorPayment>>> getVendorPayments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<VendorPayment> payments;
        if (status != null && !status.isBlank()) {
            payments = paymentRepository.findByPaymentStatus(status, pageable);
        } else {
            payments = paymentRepository.findAll(pageable);
        }
        return ResponseEntity.ok(ApiResponse.success(payments, "Paiements vendors récupérés"));
    }

    @PatchMapping("/payments/{id}/status")
    @Operation(summary = "Mettre à jour le statut d’un paiement vendor")
    public ResponseEntity<ApiResponse<VendorPayment>> updateVendorPaymentStatus(
            @PathVariable Long id,
            @RequestBody VendorPaymentStatusUpdateDTO request) {

        VendorPayment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Paiement introuvable avec l'ID: " + id));

        if (request.paymentStatus() != null && !request.paymentStatus().isBlank()) {
            payment.setPaymentStatus(request.paymentStatus().toUpperCase());
        }
        if (request.paymentMethod() != null && !request.paymentMethod().isBlank()) {
            payment.setPaymentMethod(request.paymentMethod());
        }
        if (request.paymentReference() != null && !request.paymentReference().isBlank()) {
            payment.setPaymentReference(request.paymentReference());
        }
        if (request.paidAt() != null) {
            payment.setPaidAt(request.paidAt());
        }

        payment.setUpdatedAt(LocalDateTime.now());
        VendorPayment saved = paymentRepository.save(payment);
        return ResponseEntity.ok(ApiResponse.success(saved, "Paiement mis à jour"));
    }

    @GetMapping("/history")
    @Operation(summary = "Récupérer l'historique des commissions")
    public ResponseEntity<ApiResponse<Page<com.reco.productrecommendation.modules.commission.entity.CommissionHistory>>> getCommissionHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<com.reco.productrecommendation.modules.commission.entity.CommissionHistory> history = historyRepository.findAll(pageable);
        return ResponseEntity.ok(ApiResponse.success(history, "Historique des commissions récupéré"));
    }

    record VendorPaymentStatusUpdateDTO(
            String paymentStatus,
            String paymentMethod,
            String paymentReference,
            LocalDateTime paidAt
    ) {}
}
