package com.reco.productrecommendation.modules.commission.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.commission.dto.VendorCommissionDTO;
import com.reco.productrecommendation.modules.commission.entity.CommissionHistory;
import com.reco.productrecommendation.modules.commission.entity.VendorPayment;
import com.reco.productrecommendation.modules.commission.service.CommissionService;
import com.reco.productrecommendation.modules.commission.repository.CommissionHistoryRepository;
import com.reco.productrecommendation.modules.commission.repository.VendorPaymentRepository;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/vendors/commission")
@Tag(name = "Vendor Commission", description = "Gestion des commissions pour les Vendors")
@PreAuthorize("hasAuthority('ROLE_VENDOR')")
public class VendorCommissionController {

    private final CommissionService commissionService;
    private final CommissionHistoryRepository historyRepository;
    private final VendorPaymentRepository paymentRepository;

    public VendorCommissionController(CommissionService commissionService,
                                    CommissionHistoryRepository historyRepository,
                                    VendorPaymentRepository paymentRepository) {
        this.commissionService = commissionService;
        this.historyRepository = historyRepository;
        this.paymentRepository = paymentRepository;
    }

    @GetMapping("/my-stats")
    @Operation(summary = "Récupérer les statistiques de commission du Vendor connecté")
    public ResponseEntity<ApiResponse<VendorCommissionDTO>> getMyCommissionStats(
            @AuthenticationPrincipal Vendor currentVendor) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new RuntimeException("Vendor non authentifié");
        }
        
        List<CommissionHistory> vendorHistory = historyRepository.findByVendorId(currentVendor.getId());
        
        BigDecimal grossRevenue = vendorHistory.stream()
                .map(CommissionHistory::getGrossAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal totalCommission = vendorHistory.stream()
                .map(CommissionHistory::getCommissionAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal netRevenue = vendorHistory.stream()
                .map(CommissionHistory::getVendorNetAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        Long orderCount = (long) vendorHistory.size();
        
        BigDecimal commissionRate = currentVendor.getCommissionRate() != null 
                ? currentVendor.getCommissionRate() 
                : commissionService.getActiveCommissionRate();
        
        LocalDateTime lastSaleDate = vendorHistory.stream()
                .map(CommissionHistory::getCreatedAt)
                .max(LocalDateTime::compareTo)
                .orElse(null);
        
        VendorCommissionDTO stats = new VendorCommissionDTO(
                currentVendor.getId(),
                currentVendor.getBusinessName(),
                grossRevenue,
                totalCommission,
                netRevenue,
                orderCount,
                commissionRate,
                lastSaleDate
        );
        
        return ResponseEntity.ok(ApiResponse.success(stats, "Statistiques de commission récupérées"));
    }

    @GetMapping("/history")
    @Operation(summary = "Récupérer l'historique des commissions du Vendor connecté")
    public ResponseEntity<ApiResponse<Page<CommissionHistory>>> getMyCommissionHistory(
            @AuthenticationPrincipal Vendor currentVendor,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new RuntimeException("Vendor non authentifié");
        }
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<CommissionHistory> history = historyRepository.findByVendorId(currentVendor.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(history, "Historique des commissions récupéré"));
    }

    @GetMapping("/payments")
    @Operation(summary = "Récupérer les paiements du Vendor connecté")
    public ResponseEntity<ApiResponse<Page<VendorPayment>>> getMyPayments(
            @AuthenticationPrincipal Vendor currentVendor,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new RuntimeException("Vendor non authentifié");
        }
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<VendorPayment> payments = paymentRepository.findByVendorId(currentVendor.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(payments, "Paiements récupérés"));
    }

    @GetMapping("/pending-payments")
    @Operation(summary = "Récupérer les paiements en attente du Vendor connecté")
    public ResponseEntity<ApiResponse<Page<VendorPayment>>> getMyPendingPayments(
            @AuthenticationPrincipal Vendor currentVendor,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new RuntimeException("Vendor non authentifié");
        }
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<VendorPayment> payments = paymentRepository.findByPaymentStatus("PENDING", pageable);
        return ResponseEntity.ok(ApiResponse.success(payments, "Paiements en attente récupérés"));
    }
}
