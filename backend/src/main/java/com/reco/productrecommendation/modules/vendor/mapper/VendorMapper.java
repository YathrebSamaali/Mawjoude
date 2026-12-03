package com.reco.productrecommendation.modules.vendor.mapper;

import com.reco.productrecommendation.modules.vendor.dto.VendorRequestDTO;
import com.reco.productrecommendation.modules.vendor.dto.VendorResponseDTO;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import org.springframework.stereotype.Component;

@Component
public class VendorMapper {

    public Vendor toEntity(VendorRequestDTO dto) {
        if (dto == null) {
            return null;
        }

        Vendor vendor = new Vendor();
        
        // Personal information
        vendor.setFirstName(dto.firstName());
        vendor.setLastName(dto.lastName());
        vendor.setEmail(dto.email());
        vendor.setPassword(dto.password());
        vendor.setPhoneNumber(dto.phoneNumber());
        vendor.setAddress(dto.address());
        vendor.setCity(dto.city());
        vendor.setZipCode(dto.zipCode());
        vendor.setCountry(dto.country());
        
        // Combine first and last name for contactName (legacy field)
        vendor.setContactName(dto.firstName() + " " + dto.lastName());
        
        // Store information
        vendor.setBusinessName(dto.businessName());
        vendor.setDescription(dto.description());
        vendor.setLogoUrl(dto.logoUrl());
        vendor.setStoreAddress(dto.storeAddress());
        vendor.setStoreCity(dto.storeCity());
        vendor.setStorePhone(dto.storePhone());
        
        // Shop management
        vendor.setCoverImageUrl(dto.coverImageUrl());
        vendor.setDeliveryEnabled(dto.deliveryEnabled());
        vendor.setDeliveryFee(dto.deliveryFee());
        vendor.setFreeDeliveryThreshold(dto.freeDeliveryThreshold());
        vendor.setDeliveryZones(dto.deliveryZones());
        vendor.setOpeningHours(dto.openingHours());
        
        // Additional information
        vendor.setWebsiteUrl(dto.websiteUrl());
        vendor.setTaxId(dto.taxId());
        vendor.setCommissionRate(dto.commissionRate());
        
        return vendor;
    }

    public VendorResponseDTO toResponseDTO(Vendor vendor) {
        if (vendor == null) {
            return null;
        }

        return new VendorResponseDTO(
            vendor.getId(),
            // Personal information
            vendor.getFirstName(),
            vendor.getLastName(),
            vendor.getEmail(),
            vendor.getContactName(),
            vendor.getPhoneNumber(),
            vendor.getAddress(),
            vendor.getCity(),
            vendor.getZipCode(),
            vendor.getCountry(),
            // Store information
            vendor.getBusinessName(),
            vendor.getDescription(),
            vendor.getLogoUrl(),
            vendor.getStoreAddress(),
            vendor.getStoreCity(),
            vendor.getStorePhone(),
            // Shop management
            vendor.getCoverImageUrl(),
            vendor.getDeliveryEnabled(),
            vendor.getDeliveryFee(),
            vendor.getFreeDeliveryThreshold(),
            vendor.getDeliveryZones(),
            vendor.getOpeningHours(),
            // Additional information
            vendor.getProfilePhotoUrl(),
            vendor.getWebsiteUrl(),
            vendor.getTaxId(),
            vendor.getCommissionRate(),
            vendor.getTotalRevenue(),
            vendor.getTotalSales(),
            vendor.getIsActive(),
            vendor.getStatus() != null && vendor.getStatus().toString().equals("APPROVED"),
            vendor.getStatus(),
            vendor.getVerificationDate(),
            vendor.getCreatedAt(),
            vendor.getUpdatedAt()
        );
    }

    public void updateEntityFromDTO(VendorRequestDTO dto, Vendor vendor) {
        if (dto == null || vendor == null) {
            return;
        }

        // Personal information
        if (dto.firstName() != null) {
            vendor.setFirstName(dto.firstName());
        }
        if (dto.lastName() != null) {
            vendor.setLastName(dto.lastName());
        }
        if (dto.email() != null) {
            vendor.setEmail(dto.email());
        }
        if (dto.password() != null) {
            vendor.setPassword(dto.password());
        }
        if (dto.phoneNumber() != null) {
            vendor.setPhoneNumber(dto.phoneNumber());
        }
        if (dto.address() != null) {
            vendor.setAddress(dto.address());
        }
        if (dto.city() != null) {
            vendor.setCity(dto.city());
        }
        if (dto.zipCode() != null) {
            vendor.setZipCode(dto.zipCode());
        }
        if (dto.country() != null) {
            vendor.setCountry(dto.country());
        }
        
        // Update contactName if first or last name changed
        if (dto.firstName() != null || dto.lastName() != null) {
            String firstName = dto.firstName() != null ? dto.firstName() : vendor.getFirstName();
            String lastName = dto.lastName() != null ? dto.lastName() : vendor.getLastName();
            vendor.setContactName(firstName + " " + lastName);
        }
        
        // Store information
        if (dto.businessName() != null) {
            vendor.setBusinessName(dto.businessName());
        }
        if (dto.description() != null) {
            vendor.setDescription(dto.description());
        }
        if (dto.logoUrl() != null) {
            vendor.setLogoUrl(dto.logoUrl());
        }
        if (dto.storeAddress() != null) {
            vendor.setStoreAddress(dto.storeAddress());
        }
        if (dto.storeCity() != null) {
            vendor.setStoreCity(dto.storeCity());
        }
        if (dto.storePhone() != null) {
            vendor.setStorePhone(dto.storePhone());
        }
        
        // Shop management
        if (dto.coverImageUrl() != null) {
            vendor.setCoverImageUrl(dto.coverImageUrl());
        }
        if (dto.deliveryEnabled() != null) {
            vendor.setDeliveryEnabled(dto.deliveryEnabled());
        }
        if (dto.deliveryFee() != null) {
            vendor.setDeliveryFee(dto.deliveryFee());
        }
        if (dto.freeDeliveryThreshold() != null) {
            vendor.setFreeDeliveryThreshold(dto.freeDeliveryThreshold());
        }
        if (dto.deliveryZones() != null) {
            vendor.setDeliveryZones(dto.deliveryZones());
        }
        if (dto.openingHours() != null) {
            vendor.setOpeningHours(dto.openingHours());
        }
        
        // Additional information
        if (dto.websiteUrl() != null) {
            vendor.setWebsiteUrl(dto.websiteUrl());
        }
        if (dto.taxId() != null) {
            vendor.setTaxId(dto.taxId());
        }
        if (dto.commissionRate() != null) {
            vendor.setCommissionRate(dto.commissionRate());
        }
    }
}
