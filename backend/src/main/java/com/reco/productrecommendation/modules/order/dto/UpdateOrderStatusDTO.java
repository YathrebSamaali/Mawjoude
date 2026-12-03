package com.reco.productrecommendation.modules.order.dto;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.reco.productrecommendation.common.enums.OrderStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

import java.util.Objects;

@Schema(description = "Mise à jour du statut d'une commande (version professionnelle)")
public final class UpdateOrderStatusDTO {

    @Schema(description = "Nouveau statut de la commande", example = "SHIPPED", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotNull(message = "Le statut est requis")
    private final OrderStatus status;

    @JsonCreator
    public UpdateOrderStatusDTO(@JsonProperty("status") OrderStatus status) {
        this.status = Objects.requireNonNull(status, "status ne peut pas être nul");
    }

    public OrderStatus getStatus() { return status; }

    public static UpdateOrderStatusDTO of(OrderStatus status) {
        return new UpdateOrderStatusDTO(status);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        UpdateOrderStatusDTO that = (UpdateOrderStatusDTO) o;
        return status == that.status;
    }

    @Override
    public int hashCode() {
        return Objects.hash(status);
    }

    @Override
    public String toString() {
        return "UpdateOrderStatusDTO{status=" + status + "}";
    }
}
