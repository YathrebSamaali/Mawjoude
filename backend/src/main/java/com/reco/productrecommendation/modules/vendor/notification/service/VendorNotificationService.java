package com.reco.productrecommendation.modules.vendor.notification.service;

import com.reco.productrecommendation.modules.notification.enums.NotificationChannel;
import com.reco.productrecommendation.modules.notification.enums.NotificationStatus;
import com.reco.productrecommendation.modules.notification.enums.NotificationType;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import com.reco.productrecommendation.modules.vendor.notification.dto.VendorNotificationResponseDTO;
import com.reco.productrecommendation.modules.vendor.notification.dto.VendorNotificationSummaryDTO;
import com.reco.productrecommendation.modules.vendor.notification.entity.VendorNotification;
import com.reco.productrecommendation.modules.vendor.notification.mapper.VendorNotificationMapper;
import com.reco.productrecommendation.modules.vendor.notification.repository.VendorNotificationRepository;
import com.reco.productrecommendation.exceptions.ResourceNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class VendorNotificationService {

    private final VendorNotificationRepository vendorNotificationRepository;
    private final VendorNotificationMapper vendorNotificationMapper;

    public VendorNotificationService(VendorNotificationRepository vendorNotificationRepository,
                                      VendorNotificationMapper vendorNotificationMapper) {
        this.vendorNotificationRepository = vendorNotificationRepository;
        this.vendorNotificationMapper = vendorNotificationMapper;
    }

    @Transactional(readOnly = true)
    public Page<VendorNotificationResponseDTO> getNotifications(Vendor vendor, NotificationType type, Boolean read, String search, Pageable pageable) {
        return vendorNotificationRepository.search(vendor, type, read, search, pageable)
                .map(vendorNotificationMapper::toResponseDTO);
    }

    @Transactional(readOnly = true)
    public List<VendorNotificationResponseDTO> getLatestNotifications(Vendor vendor, int limit) {
        Pageable pageable = PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "createdAt"));
        return vendorNotificationRepository.findLatestByVendor(vendor, pageable)
                .stream()
                .map(vendorNotificationMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public long countUnreadNotifications(Vendor vendor) {
        return vendorNotificationRepository.countByVendorAndReadFalse(vendor);
    }

    @Transactional(readOnly = true)
    public VendorNotificationResponseDTO getNotificationById(Long id, Vendor vendor) {
        VendorNotification notification = getVendorNotification(id, vendor);
        return vendorNotificationMapper.toResponseDTO(notification);
    }

    public VendorNotificationResponseDTO markAsRead(Long id, Vendor vendor) {
        VendorNotification notification = getVendorNotification(id, vendor);
        notification.setRead(true);
        notification.setStatus(NotificationStatus.SENT);
        return vendorNotificationMapper.toResponseDTO(vendorNotificationRepository.save(notification));
    }

    public void markAllAsRead(Vendor vendor) {
        List<VendorNotification> unreadNotifications = vendorNotificationRepository.findByVendorAndReadFalse(vendor);
        for (VendorNotification notification : unreadNotifications) {
            notification.setRead(true);
            notification.setStatus(NotificationStatus.SENT);
        }
        vendorNotificationRepository.saveAll(unreadNotifications);
    }

    public VendorNotificationResponseDTO createNotification(Vendor vendor, String title, String message, NotificationType type, NotificationChannel channel) {
        return createNotification(vendor, title, message, type, channel, null, null, null, null);
    }

    public VendorNotificationResponseDTO createNotification(Vendor vendor, String title, String message, NotificationType type, NotificationChannel channel,
                                                           String actionType, String entityType, Long entityId, String actionUrl) {
        VendorNotification notification = new VendorNotification(vendor, title, message, type, channel);
        notification.setActionType(actionType);
        notification.setEntityType(entityType);
        notification.setEntityId(entityId);
        notification.setActionUrl(actionUrl);
        VendorNotification saved = vendorNotificationRepository.save(notification);
        return vendorNotificationMapper.toResponseDTO(saved);
    }

    public void deleteNotification(Long id, Vendor vendor) {
        VendorNotification notification = getVendorNotification(id, vendor);
        vendorNotificationRepository.delete(notification);
    }

    @Transactional(readOnly = true)
    public VendorNotificationSummaryDTO getSummary(Vendor vendor) {
        long total = vendorNotificationRepository.countByVendor(vendor);
        long unread = vendorNotificationRepository.countByVendorAndReadFalse(vendor);
        long orderCount = vendorNotificationRepository.countByVendorAndType(vendor, NotificationType.ORDER);
        long systemCount = vendorNotificationRepository.countByVendorAndType(vendor, NotificationType.SYSTEM);
        long promotionCount = vendorNotificationRepository.countByVendorAndType(vendor, NotificationType.PROMOTION);
        long accountCount = vendorNotificationRepository.countByVendorAndType(vendor, NotificationType.ACCOUNT);
        long stockCount = vendorNotificationRepository.countByVendorAndType(vendor, NotificationType.STOCK);
        long reviewCount = vendorNotificationRepository.countByVendorAndType(vendor, NotificationType.REVIEW);
        long productCount = vendorNotificationRepository.countByVendorAndType(vendor, NotificationType.PRODUCT);

        return new VendorNotificationSummaryDTO(total, unread, orderCount, systemCount, promotionCount, accountCount, stockCount, reviewCount, productCount);
    }

    private VendorNotification getVendorNotification(Long id, Vendor vendor) {
        return vendorNotificationRepository.findById(id)
                .filter(notification -> notification.getVendor().equals(vendor))
                .orElseThrow(() -> new ResourceNotFoundException("Notification vendeur non trouvée avec l'ID: " + id));
    }
}