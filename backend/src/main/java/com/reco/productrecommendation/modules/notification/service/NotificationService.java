package com.reco.productrecommendation.modules.notification.service;

import com.reco.productrecommendation.exceptions.ResourceNotFoundException;
import com.reco.productrecommendation.modules.notification.dto.NotificationRequestDTO;
import com.reco.productrecommendation.modules.notification.dto.NotificationResponseDTO;
import com.reco.productrecommendation.modules.notification.entity.Notification;
import com.reco.productrecommendation.modules.notification.enums.NotificationStatus;
import com.reco.productrecommendation.modules.notification.mapper.NotificationMapper;
import com.reco.productrecommendation.modules.notification.repository.NotificationRepository;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepositoryPort userRepository;
    private final NotificationMapper notificationMapper;

    public NotificationService(NotificationRepository notificationRepository,
                              UserRepositoryPort userRepository,
                              NotificationMapper notificationMapper) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.notificationMapper = notificationMapper;
    }

    public NotificationResponseDTO createNotification(NotificationRequestDTO requestDTO) {
        User user = userRepository.findById(requestDTO.userId())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + requestDTO.userId()));

        Notification notification = new Notification(
                user,
                requestDTO.title(),
                requestDTO.message(),
                requestDTO.type(),
                requestDTO.channel()
        );

        notification.setActionType(requestDTO.actionType());
        notification.setEntityType(requestDTO.entityType());
        notification.setEntityId(requestDTO.entityId());
        notification.setActionUrl(requestDTO.actionUrl());

        Notification savedNotification = notificationRepository.save(notification);
        return notificationMapper.toResponseDTO(savedNotification);
    }

    @Transactional(readOnly = true)
    public NotificationResponseDTO getNotificationById(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification non trouvée avec l'ID: " + id));
        return notificationMapper.toResponseDTO(notification);
    }

    @Transactional(readOnly = true)
    public NotificationResponseDTO getNotificationById(User user, Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification non trouvée avec l'ID: " + id));
        if (!notification.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Notification non trouvée avec l'ID: " + id);
        }
        return notificationMapper.toResponseDTO(notification);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponseDTO> getNotificationsForUser(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return notificationRepository.findByUser_IdOrderByCreatedAtDesc(userId).stream()
                .map(notificationMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public Page<NotificationResponseDTO> getNotificationsForUser(Long userId, Pageable pageable) {
        userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return notificationRepository.findByUser_IdOrderByCreatedAtDesc(userId, pageable)
                .map(notificationMapper::toResponseDTO);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponseDTO> getUnreadNotificationsForUser(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return notificationRepository.findByUser_IdAndReadFalseOrderByCreatedAtAsc(userId).stream()
                .map(notificationMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public Page<NotificationResponseDTO> getUnreadNotificationsForUser(Long userId, Pageable pageable) {
        userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return notificationRepository.findByUser_IdAndReadFalseOrderByCreatedAtAsc(userId, pageable)
                .map(notificationMapper::toResponseDTO);
    }

    @Transactional(readOnly = true)
    public long countUnreadNotifications(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return notificationRepository.countByUser_IdAndReadFalse(userId);
    }

    public NotificationResponseDTO markAsRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification non trouvée avec l'ID: " + id));

        notification.setRead(true);
        notification.setStatus(NotificationStatus.SENT);
        notification.setSentAt(notification.getSentAt() == null ? LocalDateTime.now() : notification.getSentAt());

        return notificationMapper.toResponseDTO(notificationRepository.save(notification));
    }

    public NotificationResponseDTO markAsRead(User user, Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification non trouvée avec l'ID: " + id));
        if (!notification.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Notification non trouvée avec l'ID: " + id);
        }

        notification.setRead(true);
        notification.setStatus(NotificationStatus.SENT);
        notification.setSentAt(notification.getSentAt() == null ? LocalDateTime.now() : notification.getSentAt());

        return notificationMapper.toResponseDTO(notificationRepository.save(notification));
    }

    public void markAllAsRead(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        List<Notification> unreadNotifications = notificationRepository.findByUser_IdAndReadFalseOrderByCreatedAtAsc(userId);
        for (Notification notification : unreadNotifications) {
            notification.setRead(true);
            notification.setStatus(NotificationStatus.SENT);
            notification.setSentAt(notification.getSentAt() == null ? LocalDateTime.now() : notification.getSentAt());
        }
        notificationRepository.saveAll(unreadNotifications);
    }

    public void deleteNotification(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification non trouvée avec l'ID: " + id));
        notificationRepository.delete(notification);
    }

    public void deleteNotification(User user, Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification non trouvée avec l'ID: " + id));
        if (!notification.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Notification non trouvée avec l'ID: " + id);
        }
        notificationRepository.delete(notification);
    }
}
