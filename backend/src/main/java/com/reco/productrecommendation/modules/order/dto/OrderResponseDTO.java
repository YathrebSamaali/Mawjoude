package com.reco.productrecommendation.modules.order.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Schema(description = "Réponse d'une commande")
public record OrderResponseDTO(
    @Schema(description = "ID de la commande")
    Long id,
    @Schema(description = "ID de l'utilisateur")
    Long userId,
    @Schema(description = "Nom de l'utilisateur")
    String userName,
    @Schema(description = "Sous-total de la commande (sans frais de livraison)")
    BigDecimal subtotal,
    @Schema(description = "Montant de la réduction")
    BigDecimal discountAmount,
    @Schema(description = "Frais de livraison")
    BigDecimal deliveryFee,
    @Schema(description = "Total de la commande (avec frais de livraison)")
    BigDecimal total,
    @Schema(description = "Statut", type = "string", example = "PENDING")
    String status,
    @Schema(description = "Adresse de livraison")
    ShippingAddressResponseDTO shippingAddress,
    @Schema(description = "Moyen de paiement", example = "card")
    String paymentMethod,
    @Schema(description = "Mode de livraison", example = "standard")
    String deliveryMethod,
    @Schema(description = "Statut du paiement", example = "PAID")
    String paymentStatus,
    @Schema(description = "Email du client")
    String customerEmail,
    @Schema(description = "Téléphone du client")
    String customerPhone,
    @Schema(description = "Nom du client")
    String customerName,
    @Schema(description = "Référence de transaction (pour lier plusieurs commandes)")
    String transactionReference,
    @Schema(description = "Date de création")
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    LocalDateTime createdAt,
    @Schema(description = "Date de mise à jour")
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    LocalDateTime updatedAt,
    @Schema(description = "Articles de la commande")
    List<OrderItemResponseDTO> items,
    @Schema(description = "Commission totale de la commande")
    BigDecimal totalCommission,
    @Schema(description = "Montant net total pour le Vendor")
    BigDecimal vendorNetTotal,
    @Schema(description = "ID du vendeur propriétaire de la commande")
    Long vendorId,
    @Schema(description = "Nom commercial du vendeur")
    String vendorName,
    @Schema(description = "Sous-commandes vendeur associées à la commande globale")
    List<SellerOrderResponseDTO> sellerOrders
) {
    @Schema(description = "Article de commande")
    public record OrderItemResponseDTO(
        Long id,
        Long productId,
        String productName,
        int quantity,
        BigDecimal unitPrice,
        BigDecimal subtotal,
        BigDecimal commissionAmount,
        BigDecimal vendorNetAmount,
        BigDecimal commissionRate
    ) {}

    @Schema(description = "Sous-commande vendeur associée à une commande globale")
    public record SellerOrderResponseDTO(
        Long id,
        Long vendorId,
        String vendorName,
        String status
    ) {}

    @Schema(description = "Adresse de livraison")
    public record ShippingAddressResponseDTO(
        String street,
        String city,
        String postalCode,
        String country
    ) {}
}

