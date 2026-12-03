package com.reco.productrecommendation.modules.admin.notification.service;

import com.reco.productrecommendation.exceptions.ResourceNotFoundException;
import com.reco.productrecommendation.modules.admin.entity.Admin;
import com.reco.productrecommendation.modules.admin.notification.dto.AdminNotificationResponseDTO;
import com.reco.productrecommendation.modules.admin.notification.dto.AdminNotificationSummaryDTO;
import com.reco.productrecommendation.modules.admin.notification.entity.AdminNotification;
import com.reco.productrecommendation.modules.admin.notification.mapper.AdminNotificationMapper;
import com.reco.productrecommendation.modules.admin.notification.repository.AdminNotificationRepository;
import com.reco.productrecommendation.modules.notification.dto.NotificationRequestDTO;
import com.reco.productrecommendation.modules.notification.dto.NotificationResponseDTO;
import com.reco.productrecommendation.modules.notification.enums.NotificationChannel;
import com.reco.productrecommendation.modules.notification.enums.NotificationStatus;
import com.reco.productrecommendation.modules.notification.enums.NotificationType;
import com.reco.productrecommendation.modules.notification.service.NotificationService;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import com.reco.productrecommendation.modules.vendor.notification.dto.VendorNotificationRequestDTO;
import com.reco.productrecommendation.modules.vendor.notification.dto.VendorNotificationResponseDTO;
import com.reco.productrecommendation.modules.vendor.notification.service.VendorNotificationService;
import com.reco.productrecommendation.modules.vendor.repository.VendorRepositoryPort;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class AdminNotificationService {

    private final AdminNotificationRepository adminNotificationRepository;
    private final AdminNotificationMapper adminNotificationMapper;
    private final NotificationService notificationService;
    private final VendorNotificationService vendorNotificationService;
    private final VendorRepositoryPort vendorRepositoryPort;

    public AdminNotificationService(AdminNotificationRepository adminNotificationRepository,
                                    AdminNotificationMapper adminNotificationMapper,
                                    NotificationService notificationService,
                                    VendorNotificationService vendorNotificationService,
                                    VendorRepositoryPort vendorRepositoryPort) {
        this.adminNotificationRepository = adminNotificationRepository;
        this.adminNotificationMapper = adminNotificationMapper;
        this.notificationService = notificationService;
        this.vendorNotificationService = vendorNotificationService;
        this.vendorRepositoryPort = vendorRepositoryPort;
    }

    @Transactional(readOnly = true)
    public Page<AdminNotificationResponseDTO> getNotifications(Admin admin, NotificationType type, Boolean read, String search, Pageable pageable) {
        return adminNotificationRepository.search(admin, type, read, search, pageable)
                .map(adminNotificationMapper::toResponseDTO);
    }

    @Transactional(readOnly = true)
    public List<AdminNotificationResponseDTO> getLatestNotifications(Admin admin, int limit) {
        Pageable pageable = PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "createdAt"));
        return adminNotificationRepository.findTop5ByAdminOrderByCreatedAtDesc(admin)
                .stream()
                .map(adminNotificationMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public long countUnreadNotifications(Admin admin) {
        return adminNotificationRepository.countByAdminAndReadFalse(admin);
    }

    @Transactional(readOnly = true)
    public AdminNotificationResponseDTO getNotificationById(Admin admin, Long id) {
        AdminNotification notification = getAdminNotification(id);
        if (!notification.getAdmin().getId().equals(admin.getId())) {
            throw new ResourceNotFoundException("Notification administrateur non trouvée avec l'ID: " + id);
        }
        return adminNotificationMapper.toResponseDTO(notification);
    }

    public AdminNotificationResponseDTO markAsRead(Admin admin, Long id) {
        AdminNotification notification = getAdminNotification(id);
        if (!notification.getAdmin().getId().equals(admin.getId())) {
            throw new ResourceNotFoundException("Notification administrateur non trouvée avec l'ID: " + id);
        }
        notification.setRead(true);
        notification.setStatus(NotificationStatus.SENT);
        return adminNotificationMapper.toResponseDTO(adminNotificationRepository.save(notification));
    }

    public void markAllAsRead(Admin admin) {
        List<AdminNotification> unreadNotifications = adminNotificationRepository.findByAdminAndReadFalse(admin);
        for (AdminNotification notification : unreadNotifications) {
            notification.setRead(true);
            notification.setStatus(NotificationStatus.SENT);
        }
        adminNotificationRepository.saveAll(unreadNotifications);
    }

    public AdminNotificationResponseDTO createNotification(Admin admin, String title, String message, NotificationType type, NotificationChannel channel) {
        return createNotification(admin, title, message, type, channel, null, null, null, null);
    }

    public AdminNotificationResponseDTO createNotification(Admin admin, String title, String message, NotificationType type, NotificationChannel channel,
                                                             String actionType, String entityType, Long entityId, String actionUrl) {
        AdminNotification notification = new AdminNotification(admin, title, message, type, channel);
        notification.setActionType(actionType);
        notification.setEntityType(entityType);
        notification.setEntityId(entityId);
        notification.setActionUrl(actionUrl);
        AdminNotification saved = adminNotificationRepository.save(notification);
        return adminNotificationMapper.toResponseDTO(saved);
    }

    public NotificationResponseDTO createNotificationForUser(Long userId, NotificationRequestDTO requestDTO) {
        NotificationRequestDTO normalized = new NotificationRequestDTO(
                userId,
                requestDTO.title(),
                requestDTO.message(),
                requestDTO.type(),
                requestDTO.channel(),
                requestDTO.actionType(),
                requestDTO.entityType(),
                requestDTO.entityId(),
                requestDTO.actionUrl()
        );
        return notificationService.createNotification(normalized);
    }

    public VendorNotificationResponseDTO createNotificationForVendor(Long vendorId, VendorNotificationRequestDTO requestDTO) {
        Vendor vendor = vendorRepositoryPort.findById(vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendeur non trouvé avec l'ID: " + vendorId));

        return vendorNotificationService.createNotification(
                vendor,
                requestDTO.title(),
                requestDTO.message(),
                requestDTO.type(),
                requestDTO.channel()
        );
    }

    public void deleteNotification(Admin admin, Long id) {
        AdminNotification notification = getAdminNotification(id);
        if (!notification.getAdmin().getId().equals(admin.getId())) {
            throw new ResourceNotFoundException("Notification administrateur non trouvée avec l'ID: " + id);
        }
        adminNotificationRepository.delete(notification);
    }

    @Transactional(readOnly = true)
    public AdminNotificationSummaryDTO getSummary(Admin admin) {
        long total = adminNotificationRepository.count();
        long unread = adminNotificationRepository.countByAdminAndReadFalse(admin);
        long orderCount = adminNotificationRepository.countByAdminAndType(admin, NotificationType.ORDER);
        long systemCount = adminNotificationRepository.countByAdminAndType(admin, NotificationType.SYSTEM);
        long promotionCount = adminNotificationRepository.countByAdminAndType(admin, NotificationType.PROMOTION);
        long accountCount = adminNotificationRepository.countByAdminAndType(admin, NotificationType.ACCOUNT);

        return new AdminNotificationSummaryDTO(total, unread, orderCount, systemCount, promotionCount, accountCount);
    }

    private AdminNotification getAdminNotification(Long id) {
        return adminNotificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification administrateur non trouvée avec l'ID: " + id));
    }
}
