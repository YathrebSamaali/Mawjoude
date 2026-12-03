package com.reco.productrecommendation.modules.admin.returnrequest.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.admin.audit.service.AdminAuditService;
import com.reco.productrecommendation.modules.admin.returnrequest.entity.ReturnRequest;
import com.reco.productrecommendation.modules.admin.returnrequest.repository.ReturnRequestRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminReturnRequestController {

    private final ReturnRequestRepository returnRequestRepository;
    private final AdminAuditService auditService;

    public AdminReturnRequestController(ReturnRequestRepository returnRequestRepository, AdminAuditService auditService) {
        this.returnRequestRepository = returnRequestRepository;
        this.auditService = auditService;
    }

    @GetMapping("/returns")
    public ResponseEntity<ApiResponse<List<ReturnRequest>>> listReturns() {
        return ResponseEntity.ok(ApiResponse.success(returnRequestRepository.findAll(), "Demandes de retour récupérées"));
    }

    @PutMapping("/returns/{id}/process")
    public ResponseEntity<ApiResponse<ReturnRequest>> processReturn(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String decision,
            @RequestParam(required = false) String resolutionNote,
            @RequestParam(required = false) String adminEmail,
            HttpServletRequest request) {

        ReturnRequest entity = returnRequestRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Demande de retour introuvable: " + id));

        entity.setStatus(status);
        entity.setDecision(decision);
        entity.setResolutionNote(resolutionNote);
        entity.setAdminEmail(adminEmail);
        entity.setUpdatedAt(LocalDateTime.now());

        ReturnRequest saved = returnRequestRepository.save(entity);
        auditService.logAction("PROCESS_RETURN", "RETURN_REQUEST", saved.getId(), saved.getOrderNumber(),
                "Return request processed by admin", null, saved, "SUCCESS", request);

        return ResponseEntity.ok(ApiResponse.success(saved, "Demande de retour traitée"));
    }
}
