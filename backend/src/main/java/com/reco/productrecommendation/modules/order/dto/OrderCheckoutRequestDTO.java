package com.reco.productrecommendation.modules.order.dto;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.reco.productrecommendation.validators.ValidTunisianPhone;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import java.util.List;

@Schema(description = "DTO de requête de validation de commande depuis le panier")
public final class OrderCheckoutRequestDTO {

    @Schema(description = "Prénom du client", example = "Jean", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Le prénom est requis")
    private final String firstName;

    @Schema(description = "Nom du client", example = "Dupont", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Le nom est requis")
    private final String lastName;

    @Schema(description = "Email du client", example = "jean.dupont@example.com", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "L'email est requis")
    @Email(message = "L'email doit être valide")
    private final String email;

    @Schema(description = "Téléphone du client (numéro tunisien)", example = "20 123 456", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Le téléphone est requis")
    @ValidTunisianPhone
    private final String phone;

    @Schema(description = "Adresse de livraison", example = "123 rue de Paris", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "L'adresse est requise")
    private final String address;


    @Schema(description = "Gouvernorat de livraison (Tunisie)", example = "Tunis", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Le gouvernorat est requis")
    private final String governorate;

    @Schema(description = "Mode de livraison", example = "home_delivery")
    private final String deliveryMethod;

    @Schema(description = "Articles de commande optionnels pour un checkout visiteur")
    private final List<OrderItemDTO> items;

    @Schema(description = "Code de coupon optionnel")
    private final String couponCode;

    @Schema(description = "Montant de la réduction du coupon")
    private final java.math.BigDecimal discountAmount;

    @JsonCreator
    public OrderCheckoutRequestDTO(
            @JsonProperty("firstName") String firstName,
            @JsonProperty("lastName") String lastName,
            @JsonProperty("email") String email,
            @JsonProperty("phone") String phone,
            @JsonProperty("address") String address,
            @JsonProperty("governorate") String governorate,
            @JsonProperty("deliveryMethod") String deliveryMethod,
            @JsonProperty("items") List<OrderItemDTO> items,
            @JsonProperty("couponCode") String couponCode,
            @JsonProperty("discountAmount") java.math.BigDecimal discountAmount) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.phone = phone;
        this.address = address;
        this.governorate = governorate;
        this.deliveryMethod = deliveryMethod;
        this.items = items == null ? List.of() : List.copyOf(items);
        this.couponCode = couponCode;
        this.discountAmount = discountAmount;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public String getAddress() {
        return address;
    }

    public String getGovernorate() {
        return governorate;
    }

    public String getDeliveryMethod() {
        return deliveryMethod;
    }

    public List<OrderItemDTO> getItems() {
        return items;
    }

    public String getCouponCode() {
        return couponCode;
    }

    public java.math.BigDecimal getDiscountAmount() {
        return discountAmount;
    }
}
