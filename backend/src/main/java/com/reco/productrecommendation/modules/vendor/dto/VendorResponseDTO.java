package com.reco.productrecommendation.modules.vendor.dto;

import com.reco.productrecommendation.common.enums.VendorStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "DTO de réponse vendeur")
public record VendorResponseDTO(
    @Schema(description = "ID du vendeur", example = "1")
    Long id,

    // Personal information
    @Schema(description = "Prénom", example = "Jean")
    String firstName,

    @Schema(description = "Nom", example = "Dupont")
    String lastName,

    @Schema(description = "Email", example = "jean.dupont@techstore.com")
    String email,

    @Schema(description = "Nom du contact", example = "Jean Dupont")
    String contactName,

    @Schema(description = "Numéro de téléphone", example = "+33 6 12 34 56 78")
    String phoneNumber,

    @Schema(description = "Adresse", example = "123 Rue de la Paix")
    String address,

    @Schema(description = "Ville", example = "Paris")
    String city,

    @Schema(description = "Code postal", example = "75001")
    String zipCode,

    @Schema(description = "Pays", example = "France")
    String country,

    // Store information
    @Schema(description = "Nom de l'entreprise", example = "TechStore Paris")
    String businessName,

    @Schema(description = "Description de l'entreprise", example = "Spécialiste en électronique")
    String description,

    @Schema(description = "URL du logo", example = "https://example.com/logo.png")
    String logoUrl,

    @Schema(description = "Adresse de la boutique", example = "456 Avenue des Champs-Élysées")
    String storeAddress,

    @Schema(description = "Ville de la boutique", example = "Paris")
    String storeCity,

    @Schema(description = "Téléphone de la boutique", example = "+33 1 23 45 67 89")
    String storePhone,

    // Shop management
    @Schema(description = "URL de l'image de couverture", example = "https://example.com/cover.jpg")
    String coverImageUrl,

    @Schema(description = "Livraison activée", example = "true")
    Boolean deliveryEnabled,

    @Schema(description = "Frais de livraison", example = "5.00")
    BigDecimal deliveryFee,

    @Schema(description = "Seuil de livraison gratuite", example = "50.00")
    BigDecimal freeDeliveryThreshold,

    @Schema(description = "Zones de livraison (JSON)", example = "[\"Paris\", \"Lyon\", \"Marseille\"]")
    String deliveryZones,

    @Schema(description = "Horaires d'ouverture (JSON)", example = "{\"monday\":{\"enabled\":true,\"open\":\"09:00\",\"close\":\"18:00\"}}")
    String openingHours,

    // Additional information
    @Schema(description = "URL de la photo de profil", example = "https://example.com/profile.jpg")
    String profilePhotoUrl,

    @Schema(description = "URL du site web", example = "https://techstore.com")
    String websiteUrl,

    @Schema(description = "Identifiant fiscal", example = "FR12345678901")
    String taxId,

    @Schema(description = "Taux de commission", example = "10.00")
    BigDecimal commissionRate,

    @Schema(description = "Revenu total", example = "15000.00")
    BigDecimal totalRevenue,

    @Schema(description = "Nombre total de ventes", example = "150")
    Integer totalSales,

    @Schema(description = "Statut d'activation", example = "true")
    Boolean isActive,

    @Schema(description = "Statut de vérification", example = "true")
    Boolean isVerified,

    @Schema(description = "Statut du vendeur", example = "APPROVED")
    VendorStatus status,

    @Schema(description = "Date de vérification")
    LocalDateTime verificationDate,

    @Schema(description = "Date de création")
    LocalDateTime createdAt,

    @Schema(description = "Date de mise à jour")
    LocalDateTime updatedAt
) {}
