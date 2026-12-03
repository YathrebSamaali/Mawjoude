package com.reco.productrecommendation.modules.admin.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.admin.audit.entity.AdminAuditLog;
import com.reco.productrecommendation.modules.admin.audit.repository.AdminAuditLogRepository;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AdminSecurityAuditControllerTest {

    @Test
    void shouldExposeAdminLogsAndActionsEndpoints() {
        AdminAuditLogRepository repository = mock(AdminAuditLogRepository.class);
        AdminAuditLog log = new AdminAuditLog();
        log.setAction("VALIDATE_VENDOR");
        log.setAdminEmail("admin@admin.com");
        log.setStatus("SUCCESS");
        log.setCreatedAt(LocalDateTime.now());

        when(repository.findAll(any(Pageable.class))).thenReturn(new PageImpl<>(List.of(log)));
        when(repository.findByActionOrderByCreatedAtDesc(eq("VALIDATE_VENDOR"), any(Pageable.class)))
            .thenReturn(new PageImpl<>(List.of(log)));

        AdminSecurityAuditController controller = new AdminSecurityAuditController(repository);

        ResponseEntity<ApiResponse<Page<AdminAuditLog>>> logs = controller.getAdminLogs(0, 20, null);
        ResponseEntity<ApiResponse<Page<AdminAuditLog>>> actions = controller.getAdminActions(0, 20, null);

        assertThat(logs.getStatusCode().is2xxSuccessful()).isTrue();
        assertThat(actions.getStatusCode().is2xxSuccessful()).isTrue();
        assertThat(logs.getBody()).isNotNull();
        assertThat(actions.getBody()).isNotNull();
    }
}
