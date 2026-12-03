package com.reco.productrecommendation.modules.order.dto;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.util.Objects;

@Schema(description = "Article d'une commande (version professionnelle)")
public final class OrderItemDTO {

    @Schema(description = "ID du produit", example = "101", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotNull(message = "L'ID du produit est requis")
    private final Long productId;

    @Schema(description = "Quantité commandée", example = "2", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotNull(message = "La quantité est requise")
    @Positive(message = "La quantité doit être positive")
    private final int quantity;

    @JsonCreator
    public OrderItemDTO(
            @JsonProperty("productId") Long productId,
            @JsonProperty("quantity") int quantity) {
        this.productId = Objects.requireNonNull(productId, "productId ne peut pas être nul");
        if (quantity <= 0) throw new IllegalArgumentException("quantity doit être positive");
        this.quantity = quantity;
    }

    public Long getProductId() { return productId; }
    public int getQuantity() { return quantity; }

    public static OrderItemDTO of(Long productId, int quantity) {
        return new OrderItemDTO(productId, quantity);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        OrderItemDTO that = (OrderItemDTO) o;
        return quantity == that.quantity && Objects.equals(productId, that.productId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(productId, quantity);
    }

    @Override
    public String toString() {
        return "OrderItemDTO{productId=" + productId + ", quantity=" + quantity + "}";
    }
}
