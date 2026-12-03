package com.reco.productrecommendation.modules.vendor.service;

import com.reco.productrecommendation.common.enums.VendorStatus;
import com.reco.productrecommendation.modules.notification.enums.NotificationChannel;
import com.reco.productrecommendation.modules.notification.enums.NotificationType;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import com.reco.productrecommendation.modules.vendor.exception.VendorAlreadyExistsException;
import com.reco.productrecommendation.modules.vendor.exception.VendorNotFoundException;
import com.reco.productrecommendation.modules.vendor.notification.service.VendorNotificationService;
import com.reco.productrecommendation.modules.vendor.repository.VendorRepositoryPort;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.review.repository.ReviewRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
@Transactional
public class VendorService {

    private final VendorRepositoryPort vendorRepository;
    private final PasswordEncoder passwordEncoder;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final ReviewRepository reviewRepository;
    private final VendorNotificationService vendorNotificationService;

    public VendorService(VendorRepositoryPort vendorRepository, 
                        PasswordEncoder passwordEncoder,
                        ProductRepository productRepository,
                        OrderRepository orderRepository,
                        ReviewRepository reviewRepository,
                        VendorNotificationService vendorNotificationService) {
        this.vendorRepository = vendorRepository;
        this.passwordEncoder = passwordEncoder;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.reviewRepository = reviewRepository;
        this.vendorNotificationService = vendorNotificationService;
    }

    @Transactional(readOnly = true)
    public Vendor getVendorById(Long id) {
        return vendorRepository.findById(id)
            .orElseThrow(() -> new VendorNotFoundException(id));
    }

    @Transactional(readOnly = true)
    public Vendor getVendorByEmail(String email) {
        return vendorRepository.findByEmail(normalizeEmail(email))
            .orElseThrow(() -> new VendorNotFoundException(email));
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public List<Vendor> getAllVendors() {
        return vendorRepository.findAllVendors();
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public Page<Vendor> getAllVendors(Pageable pageable) {
        return vendorRepository.findAll(pageable);
    }

    @Transactional(readOnly = true)
    public Page<Vendor> getActiveVendors(Pageable pageable) {
        return vendorRepository.findActiveVendors(pageable);
    }

    @Transactional(readOnly = true)
    public Page<Vendor> getVerifiedVendors(Pageable pageable) {
        return vendorRepository.findByStatus(VendorStatus.APPROVED, pageable);
    }

    @Transactional(readOnly = true)
    public Page<Vendor> getVendorsByStatus(VendorStatus status, Pageable pageable) {
        return vendorRepository.findByStatus(status, pageable);
    }

    public Vendor createVendor(Vendor vendor) {
        String normalizedEmail = normalizeEmail(vendor.getEmail());
        
        if (vendorRepository.existsByEmail(normalizedEmail)) {
            throw new VendorAlreadyExistsException(normalizedEmail);
        }

        vendor.setEmail(normalizedEmail);
        vendor.setPassword(passwordEncoder.encode(vendor.getPassword()));
        vendor.setIsActive(true);
        vendor.setStatus(VendorStatus.PENDING);
        
        Vendor savedVendor = vendorRepository.save(vendor);
        
        // Create notification for the vendor
        vendorNotificationService.createNotification(
            savedVendor,
            "Inscription enregistrée",
            "Votre demande d'inscription a été envoyée. Votre compte doit être validé par l'administrateur avant de pouvoir accéder à votre espace Vendor.",
            NotificationType.ACCOUNT,
            NotificationChannel.INTERNAL
        );
        
        return savedVendor;
    }

    public Vendor updateVendor(Long id, Vendor vendor) {
        Vendor existingVendor = getVendorById(id);
        String updatedEmail = normalizeEmail(vendor.getEmail());

        if (!updatedEmail.equalsIgnoreCase(existingVendor.getEmail()) && vendorRepository.existsByEmail(updatedEmail)) {
            throw new VendorAlreadyExistsException(updatedEmail);
        }

        // Personal information
        existingVendor.setFirstName(vendor.getFirstName());
        existingVendor.setLastName(vendor.getLastName());
        existingVendor.setEmail(updatedEmail);
        if (vendor.getPassword() != null && !vendor.getPassword().isBlank()) {
            existingVendor.setPassword(passwordEncoder.encode(vendor.getPassword()));
        }
        existingVendor.setContactName(vendor.getContactName());
        existingVendor.setPhoneNumber(vendor.getPhoneNumber());
        existingVendor.setAddress(vendor.getAddress());
        existingVendor.setCity(vendor.getCity());
        existingVendor.setZipCode(vendor.getZipCode());
        existingVendor.setCountry(vendor.getCountry());
        
        // Store information
        existingVendor.setBusinessName(vendor.getBusinessName());
        existingVendor.setDescription(vendor.getDescription());
        existingVendor.setLogoUrl(vendor.getLogoUrl());
        existingVendor.setStoreAddress(vendor.getStoreAddress());
        existingVendor.setStoreCity(vendor.getStoreCity());
        existingVendor.setStorePhone(vendor.getStorePhone());
        
        // Additional information
        existingVendor.setProfilePhotoUrl(vendor.getProfilePhotoUrl());
        existingVendor.setWebsiteUrl(vendor.getWebsiteUrl());
        existingVendor.setTaxId(vendor.getTaxId());

        return vendorRepository.save(existingVendor);
    }

    public void changePassword(Long vendorId, String currentPassword, String newPassword) {
        Vendor vendor = getVendorById(vendorId);
        
        // Verify current password
        if (!passwordEncoder.matches(currentPassword, vendor.getPassword())) {
            throw new IllegalArgumentException("Mot de passe actuel incorrect");
        }
        
        // Validate new password
        if (newPassword == null || newPassword.length() < 8) {
            throw new IllegalArgumentException("Le nouveau mot de passe doit contenir au moins 8 caractères");
        }
        
        // Update password
        vendor.setPassword(passwordEncoder.encode(newPassword));
        vendorRepository.save(vendor);
    }

    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public Vendor approveVendor(Long id) {
        Vendor vendor = getVendorById(id);
        vendor.setStatus(VendorStatus.APPROVED);
        vendor.setVerificationDate(LocalDateTime.now());
        vendor.setIsActive(true);
        Vendor savedVendor = vendorRepository.save(vendor);
        
        // Send notification to vendor
        vendorNotificationService.createNotification(
            savedVendor,
            "Compte approuvé",
            "Votre compte Vendor a été approuvé. Vous pouvez maintenant accéder à votre espace vendeur.",
            NotificationType.ACCOUNT,
            NotificationChannel.INTERNAL
        );
        
        return savedVendor;
    }

    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public Vendor rejectVendor(Long id, String reason) {
        Vendor vendor = getVendorById(id);
        vendor.setStatus(VendorStatus.REJECTED);
        vendor.setRejectionReason(reason);
        vendor.setIsActive(false);
        Vendor savedVendor = vendorRepository.save(vendor);
        
        // Send notification to vendor
        String message = "Votre demande d'inscription Vendor a été refusée.";
        if (reason != null && !reason.isBlank()) {
            message += " Raison: " + reason;
        }
        vendorNotificationService.createNotification(
            savedVendor,
            "Demande refusée",
            message,
            NotificationType.ACCOUNT,
            NotificationChannel.INTERNAL
        );
        
        return savedVendor;
    }

    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public Vendor suspendVendor(Long id, String reason) {
        Vendor vendor = getVendorById(id);
        vendor.setStatus(VendorStatus.SUSPENDED);
        vendor.setRejectionReason(reason);
        vendor.setIsActive(false);
        Vendor savedVendor = vendorRepository.save(vendor);
        
        // Send notification to vendor
        String message = "Votre compte Vendor a été suspendu.";
        if (reason != null && !reason.isBlank()) {
            message += " Raison: " + reason;
        }
        vendorNotificationService.createNotification(
            savedVendor,
            "Compte suspendu",
            message,
            NotificationType.ACCOUNT,
            NotificationChannel.INTERNAL
        );
        
        return savedVendor;
    }

    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public Vendor reactivateVendor(Long id) {
        Vendor vendor = getVendorById(id);
        vendor.setStatus(VendorStatus.APPROVED);
        vendor.setIsActive(true);
        vendor.setRejectionReason(null);
        Vendor savedVendor = vendorRepository.save(vendor);
        
        // Send notification to vendor
        vendorNotificationService.createNotification(
            savedVendor,
            "Compte réactivé",
            "Votre compte Vendor a été réactivé. Vous pouvez maintenant accéder à votre espace vendeur.",
            NotificationType.ACCOUNT,
            NotificationChannel.INTERNAL
        );
        
        return savedVendor;
    }

    public Vendor activateVendor(Long id) {
        Vendor vendor = getVendorById(id);
        vendor.setIsActive(true);
        return vendorRepository.save(vendor);
    }

    public Vendor deactivateVendor(Long id) {
        Vendor vendor = getVendorById(id);
        vendor.setIsActive(false);
        return vendorRepository.save(vendor);
    }

    public void deleteVendor(Long id) {
        Vendor vendor = getVendorById(id);
        vendor.setDeletedAt(LocalDateTime.now());
        vendor.setIsActive(false);
        vendorRepository.save(vendor);
    }

    public void updateLastLogin(Long id) {
        Vendor vendor = getVendorById(id);
        vendor.setLastLogin(LocalDateTime.now());
        vendorRepository.save(vendor);
    }

    public Vendor updateCommissionRate(Long id, BigDecimal commissionRate) {
        Vendor vendor = getVendorById(id);
        vendor.setCommissionRate(commissionRate);
        return vendorRepository.save(vendor);
    }

    public Vendor updateLogo(Long id, String logoUrl) {
        Vendor vendor = getVendorById(id);
        vendor.setLogoUrl(logoUrl);
        return vendorRepository.save(vendor);
    }

    public Vendor updateProfileImage(Long id, String profileImageUrl) {
        Vendor vendor = getVendorById(id);
        vendor.setProfilePhotoUrl(profileImageUrl);
        return vendorRepository.save(vendor);
    }

    public Vendor updateRevenue(Long id, BigDecimal revenue) {
        Vendor vendor = getVendorById(id);
        vendor.setTotalRevenue(vendor.getTotalRevenue().add(revenue));
        return vendorRepository.save(vendor);
    }

    public Vendor incrementSales(Long id) {
        Vendor vendor = getVendorById(id);
        vendor.setTotalSales(vendor.getTotalSales() + 1);
        return vendorRepository.save(vendor);
    }

    public boolean existsByEmail(String email) {
        return vendorRepository.existsByEmail(normalizeEmail(email));
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    // ========== VENDOR SPECIFIC STATISTICS ==========
    
    @Transactional(readOnly = true)
    public long getActiveProductsCount(Long vendorId) {
        return productRepository.countByVendorIdAndIsAvailableTrue(vendorId);
    }

    @Transactional(readOnly = true)
    public long getInStockProductsCount(Long vendorId) {
        return productRepository.countByVendorIdAndStockGreaterThan(vendorId, 0);
    }

    @Transactional(readOnly = true)
    public long getTotalProductsCount(Long vendorId) {
        return productRepository.countByVendorId(vendorId);
    }

    @Transactional(readOnly = true)
    public long getVendorOrdersCount(Long vendorId) {
        return orderRepository.countByVendorId(vendorId);
    }

    @Transactional(readOnly = true)
    public long getVendorReviewsCount(Long vendorId) {
        return reviewRepository.countByVendorId(vendorId);
    }

    @Transactional(readOnly = true)
    public BigDecimal getVendorAverageRating(Long vendorId) {
        Double avgRating = reviewRepository.findAverageRatingByVendorId(vendorId);
        return avgRating != null ? BigDecimal.valueOf(avgRating) : BigDecimal.ZERO;
    }

    @Transactional(readOnly = true)
    public long getVendorCustomerCount(Long vendorId) {
        return orderRepository.countDistinctCustomersByVendorId(vendorId);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public Page<com.reco.productrecommendation.modules.product.dto.ProductResponseDTO> getVendorProducts(Long vendorId, Pageable pageable) {
        Page<com.reco.productrecommendation.modules.product.entity.Product> products = productRepository.findByVendorId(vendorId, pageable);
        return products.map(product -> new com.reco.productrecommendation.modules.product.dto.ProductResponseDTO(
            product.getId(),
            product.getName(),
            product.getBrand(),
            product.getPrice(),
            product.getDescription(),
            product.getDetailedDescription(),
            product.getSpecifications(),
            product.getImages(),
            product.getTags(),
            product.getCategoryEntity() != null ? product.getCategoryEntity().getId() : null,
            product.getCategory(),
            product.getThumbnailUrl(),
            product.getPrice(),
            product.getStock(),
            product.getMinStock(),
            product.getMaxStock(),
            product.getStockStatus(),
            product.getRatingAvg(),
            product.getRatingCount(),
            product.getPopularityScore(),
            product.getSlug(),
            product.getSku(),
            product.isAvailable(),
            product.getBadge(),
            product.getBadgeColor(),
            java.util.Collections.emptyList()
        ));
    }
}
