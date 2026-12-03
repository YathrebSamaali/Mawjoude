package com.reco.productrecommendation.modules.vendor.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

@Schema(description = "DTO de requête vendeur")
public record VendorRequestDTO(
    // ==================== INFORMATIONS PERSONNELLES ====================
    @Schema(description = "Prénom", example = "Jean")
    @NotBlank(message = "Le prénom est requis")
    String firstName,

    @Schema(description = "Nom", example = "Dupont")
    @NotBlank(message = "Le nom est requis")
    String lastName,

    @Schema(description = "Email professionnel", example = "jean.dupont@techstore.com")
    @NotBlank(message = "L'email est requis")
    @Email(message = "L'email doit être valide")
    String email,

    @Schema(description = "Téléphone personnel", example = "+33 6 12 34 56 78")
    @NotBlank(message = "Le téléphone est requis")
    String phoneNumber,

    @Schema(description = "Adresse personnelle", example = "123 Rue de la Paix")
    @NotBlank(message = "L'adresse est requise")
    String address,

    @Schema(description = "Ville personnelle", example = "Paris")
    @NotBlank(message = "La ville est requise")
    String city,

    @Schema(description = "Mot de passe", example = "securePassword123")
    @NotBlank(message = "Le mot de passe est requis")
    @Size(min = 8, message = "Le mot de passe doit contenir au moins 8 caractères")
    String password,

    // ==================== INFORMATIONS DE LA BOUTIQUE ====================
    @Schema(description = "Nom de la boutique", example = "TechStore Paris")
    @NotBlank(message = "Le nom de la boutique est requis")
    String businessName,

    @Schema(description = "Description de la boutique", example = "Spécialiste en électronique et gadgets")
    String description,

    @Schema(description = "Logo de la boutique (URL)", example = "https://example.com/logo.png")
    String logoUrl,

    @Schema(description = "Adresse de la boutique", example = "456 Avenue des Champs-Élysées")
    String storeAddress,

    @Schema(description = "Ville de la boutique", example = "Paris")
    String storeCity,

    @Schema(description = "Téléphone de la boutique", example = "+33 1 23 45 67 89")
    String storePhone,

    // ==================== GESTION DE LA BOUTIQUE ====================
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

    // ==================== INFORMATIONS SUPPLÉMENTAIRES ====================
    @Schema(description = "Code postal", example = "75001")
    String zipCode,

    @Schema(description = "Pays", example = "France")
    String country,

    @Schema(description = "URL du site web", example = "https://techstore.com")
    String websiteUrl,

    @Schema(description = "Identifiant fiscal", example = "FR12345678901")
    String taxId,

    @Schema(description = "Taux de commission", example = "10.00")
    BigDecimal commissionRate
) {}
