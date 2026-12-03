package com.reco.productrecommendation.modules.admin.audit.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.reco.productrecommendation.modules.admin.audit.entity.AdminAuditLog;
import com.reco.productrecommendation.modules.admin.audit.repository.AdminAuditLogRepository;
import com.reco.productrecommendation.modules.admin.entity.Admin;
import com.reco.productrecommendation.modules.admin.repository.AdminRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@Service
public class AdminAuditService {

    private static final Logger logger = LoggerFactory.getLogger(AdminAuditService.class);

    private final AdminAuditLogRepository auditLogRepository;
    private final AdminRepository adminRepository;
    private final ObjectMapper objectMapper;

    public AdminAuditService(
            AdminAuditLogRepository auditLogRepository,
            AdminRepository adminRepository,
            ObjectMapper objectMapper) {
        this.auditLogRepository = auditLogRepository;
        this.adminRepository = adminRepository;
        this.objectMapper = objectMapper;
    }

    @Async
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void logAction(
            String action,
            String entityType,
            Long entityId,
            String entityName,
            String description,
            Object oldValue,
            Object newValue,
            String status,
            HttpServletRequest request) {

        try {
            AdminAuditLog auditLog = new AdminAuditLog();
            
            // Get admin information from security context
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.isAuthenticated()) {
                String email = authentication.getName();
                Optional<Admin> adminOpt = adminRepository.findByEmail(email);
                if (adminOpt.isPresent()) {
                    Admin admin = adminOpt.get();
                    auditLog.setAdminId(admin.getId());
                    auditLog.setAdminEmail(admin.getEmail());
                } else {
                    auditLog.setAdminEmail(email);
                    logger.warn("Admin not found in database for email: {}", email);
                }
            }

            auditLog.setAction(action);
            auditLog.setEntityType(entityType);
            auditLog.setEntityId(entityId);
            auditLog.setEntityName(entityName);
            auditLog.setDescription(description);

            // Capture request information
            if (request != null) {
                auditLog.setIpAddress(getClientIpAddress(request));
                auditLog.setUserAgent(request.getHeader("User-Agent"));
            }

            // Serialize old and new values
            if (oldValue != null) {
                auditLog.setOldValues(objectMapper.writeValueAsString(oldValue));
            }
            if (newValue != null) {
                auditLog.setNewValues(objectMapper.writeValueAsString(newValue));
            }

            auditLog.setStatus(status != null ? status : "SUCCESS");

            auditLogRepository.save(auditLog);
            logger.debug("Audit log saved: {} {} by {}", action, entityType, auditLog.getAdminEmail());

        } catch (Exception e) {
            logger.error("Failed to save audit log for action: {}", action, e);
            // Don't throw exception to avoid breaking the main operation
        }
    }

    @Async
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void logError(
            String action,
            String entityType,
            Long entityId,
            String errorMessage,
            HttpServletRequest request) {

        try {
            AdminAuditLog auditLog = new AdminAuditLog();
            
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.isAuthenticated()) {
                String email = authentication.getName();
                Optional<Admin> adminOpt = adminRepository.findByEmail(email);
                if (adminOpt.isPresent()) {
                    Admin admin = adminOpt.get();
                    auditLog.setAdminId(admin.getId());
                    auditLog.setAdminEmail(admin.getEmail());
                } else {
                    auditLog.setAdminEmail(email);
                }
            }

            auditLog.setAction(action);
            auditLog.setEntityType(entityType);
            auditLog.setEntityId(entityId);
            auditLog.setDescription("Operation failed");
            auditLog.setErrorMessage(errorMessage);
            auditLog.setStatus("FAILED");

            if (request != null) {
                auditLog.setIpAddress(getClientIpAddress(request));
                auditLog.setUserAgent(request.getHeader("User-Agent"));
            }

            auditLogRepository.save(auditLog);
            logger.warn("Audit error log saved: {} {} - {}", action, entityType, errorMessage);

        } catch (Exception e) {
            logger.error("Failed to save audit error log for action: {}", action, e);
        }
    }

    @Async
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void logLogin(String email, boolean success, HttpServletRequest request) {
        try {
            AdminAuditLog auditLog = new AdminAuditLog();
            
            Optional<Admin> adminOpt = adminRepository.findByEmail(email);
            if (adminOpt.isPresent()) {
                Admin admin = adminOpt.get();
                auditLog.setAdminId(admin.getId());
                auditLog.setAdminEmail(admin.getEmail());
            } else {
                auditLog.setAdminEmail(email);
            }

            auditLog.setAction("LOGIN");
            auditLog.setDescription(success ? "Admin login successful" : "Admin login failed");
            auditLog.setStatus(success ? "SUCCESS" : "FAILED");

            if (request != null) {
                auditLog.setIpAddress(getClientIpAddress(request));
                auditLog.setUserAgent(request.getHeader("User-Agent"));
            }

            auditLogRepository.save(auditLog);
            logger.info("Login audit log saved: {} - {}", email, success ? "SUCCESS" : "FAILED");

        } catch (Exception e) {
            logger.error("Failed to save login audit log for email: {}", email, e);
        }
    }

    private String getClientIpAddress(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}