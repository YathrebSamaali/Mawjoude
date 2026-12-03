package com.reco.productrecommendation.modules.order.dto;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

@Schema(description = "DTO de requête de commande")
public final class OrderRequestDTO {

    @Schema(description = "Liste des articles de la commande", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotEmpty(message = "Au moins un article est requis")
    @Valid
    private final List<OrderItemDTO> items;

    @JsonCreator
    public OrderRequestDTO(@JsonProperty("items") List<OrderItemDTO> items) {
        if (items == null || items.isEmpty()) {
            throw new IllegalArgumentException("Au moins un article est requis");
        }
        this.items = List.copyOf(items);
    }

    public List<OrderItemDTO> getItems() {
        return items;
    }
}
