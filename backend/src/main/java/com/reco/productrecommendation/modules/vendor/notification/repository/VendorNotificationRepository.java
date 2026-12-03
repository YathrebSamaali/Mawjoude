package com.reco.productrecommendation.modules.vendor.notification.repository;

import com.reco.productrecommendation.modules.notification.enums.NotificationType;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import com.reco.productrecommendation.modules.vendor.notification.entity.VendorNotification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VendorNotificationRepository extends JpaRepository<VendorNotification, Long> {

    @Query("SELECT n FROM VendorNotification n " +
            "WHERE n.vendor = :vendor " +
            "AND (:type IS NULL OR n.type = :type) " +
            "AND (:readStatus IS NULL OR n.read = :readStatus) " +
            "AND ((:search IS NULL OR :search = '') " +
            "OR LOWER(n.title) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(n.message) LIKE LOWER(CONCAT('%', :search, '%'))) " +
            "ORDER BY n.createdAt DESC")
    Page<VendorNotification> search(
            @Param("vendor") Vendor vendor,
            @Param("type") NotificationType type,
            @Param("readStatus") Boolean readStatus,
            @Param("search") String search,
            Pageable pageable
    );

    @Query("SELECT n FROM VendorNotification n WHERE n.vendor = :vendor ORDER BY n.createdAt DESC")
    List<VendorNotification> findLatestByVendor(@Param("vendor") Vendor vendor, Pageable pageable);

    long countByVendor(Vendor vendor);

    long countByVendorAndReadFalse(Vendor vendor);

    long countByVendorAndType(Vendor vendor, NotificationType type);

    List<VendorNotification> findByVendorAndReadFalse(Vendor vendor);
}