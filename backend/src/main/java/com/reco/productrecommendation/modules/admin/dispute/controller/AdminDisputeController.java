package com.reco.productrecommendation.modules.admin.dispute.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.admin.audit.service.AdminAuditService;
import com.reco.productrecommendation.modules.admin.dispute.entity.Dispute;
import com.reco.productrecommendation.modules.admin.dispute.repository.DisputeRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminDisputeController {

    private final DisputeRepository disputeRepository;
    private final AdminAuditService auditService;

    public AdminDisputeController(DisputeRepository disputeRepository, AdminAuditService auditService) {
        this.disputeRepository = disputeRepository;
        this.auditService = auditService;
    }

    @GetMapping("/disputes")
    public ResponseEntity<ApiResponse<List<Dispute>>> listDisputes() {
        return ResponseEntity.ok(ApiResponse.success(disputeRepository.findAll(), "Litiges récupérés"));
    }

    @PutMapping("/disputes/{id}/intervene")
    public ResponseEntity<ApiResponse<Dispute>> interveneDispute(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String adminAction,
            @RequestParam(required = false) String resolutionNote,
            @RequestParam(required = false) String resolutionHistory,
            HttpServletRequest request) {

        Dispute entity = disputeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Litige introuvable: " + id));

        String previousHistory = entity.getResolutionHistory();
        String historyEntry = LocalDateTime.now() + " | ADMIN_ACTION=" + adminAction + " | NOTE=" + resolutionNote;
        if (previousHistory == null || previousHistory.isBlank()) {
            entity.setResolutionHistory(historyEntry);
        } else {
            entity.setResolutionHistory(previousHistory + "\n" + historyEntry);
        }

        entity.setStatus(status);
        entity.setAdminAction(adminAction);
        entity.setResolutionNote(resolutionNote);
        entity.setUpdatedAt(LocalDateTime.now());

        Dispute saved = disputeRepository.save(entity);
        auditService.logAction("INTERVENE_DISPUTE", "DISPUTE", saved.getId(), saved.getOrderNumber(),
                "Dispute intervention recorded", null, saved, "SUCCESS", request);

        return ResponseEntity.ok(ApiResponse.success(saved, "Intervention sur litige enregistrée"));
    }
}
