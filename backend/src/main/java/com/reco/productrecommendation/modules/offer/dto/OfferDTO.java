package com.reco.productrecommendation.modules.offer.dto;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Objects;

@Schema(description = "Offre promotionnelle (version professionnelle)")
public final class OfferDTO {

    @Schema(description = "ID de l'offre", example = "10")
    private final Long id;

    @Schema(description = "ID du produit", example = "101", requiredMode = Schema.RequiredMode.REQUIRED)
    private final Long productId;

    @Schema(description = "Pourcentage de réduction", example = "15.5")
    private final BigDecimal discountPercent;

    @Schema(description = "Montant de la réduction", example = "10.00")
    private final BigDecimal discountAmount;

    @Schema(description = "Description de l'offre")
    private final String description;

    @Schema(description = "Date de début", example = "2025-01-01T00:00:00", requiredMode = Schema.RequiredMode.REQUIRED)
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @JsonDeserialize(using = OfferDateTimeDeserializer.class)
    private final LocalDateTime startDate;

    @Schema(description = "Date de fin", example = "2025-01-31T23:59:59", requiredMode = Schema.RequiredMode.REQUIRED)
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @JsonDeserialize(using = OfferDateTimeDeserializer.class)
    private final LocalDateTime endDate;

    @Schema(description = "Indique si l'offre est active", example = "true")
    private final boolean active;

    @JsonCreator
    public OfferDTO(
            @JsonProperty("id") Long id,
            @JsonProperty("productId") Long productId,
            @JsonProperty("discountPercent") BigDecimal discountPercent,
            @JsonProperty("discountAmount") BigDecimal discountAmount,
            @JsonProperty("description") String description,
            @JsonProperty("startDate") LocalDateTime startDate,
            @JsonProperty("endDate") LocalDateTime endDate,
            @JsonProperty("active") boolean active) {
        this.id = id;
        this.productId = Objects.requireNonNull(productId, "productId ne peut pas être nul");
        this.discountPercent = normalizePercent(discountPercent);
        this.discountAmount = normalizeAmount(discountAmount);
        this.description = description;
        this.startDate = normalizeLocalDateTime(startDate);
        this.endDate = normalizeLocalDateTime(endDate);
        if (endDate.isBefore(startDate)) {
            throw new IllegalArgumentException("endDate doit être après startDate");
        }
        if (this.discountPercent == null && this.discountAmount == null) {
            throw new IllegalArgumentException("Une offre doit contenir soit un pourcentage, soit un montant de réduction");
        }
        if (this.discountAmount != null && this.discountAmount.signum() <= 0) {
            throw new IllegalArgumentException("discountAmount doit être supérieur à 0");
        }
        this.active = active;
    }

    public OfferDTO(Long productId, BigDecimal discountPercent, BigDecimal discountAmount, String description,
                    LocalDateTime startDate, LocalDateTime endDate, boolean active) {
        this(null, productId, discountPercent, discountAmount, description, startDate, endDate, active);
    }

    private BigDecimal normalizePercent(BigDecimal value) {
        if (value == null) {
            return null;
        }
        BigDecimal normalized = value.setScale(2, RoundingMode.HALF_UP);
        if (normalized.compareTo(BigDecimal.ZERO) <= 0 || normalized.compareTo(new BigDecimal("100")) > 0) {
            throw new IllegalArgumentException("discountPercent doit être compris entre 0 et 100");
        }
        return normalized;
    }

    private BigDecimal normalizeAmount(BigDecimal value) {
        if (value == null) {
            return null;
        }
        return value.setScale(2, RoundingMode.HALF_UP);
    }

    private LocalDateTime normalizeLocalDateTime(LocalDateTime value) {
        if (value == null) {
            throw new IllegalArgumentException("startDate et endDate ne peuvent pas être nuls");
        }
        return value;
    }

    public Long getId() { return id; }

    public Long getProductId() { return productId; }
    public BigDecimal getDiscountPercent() { return discountPercent; }
    public LocalDateTime getStartDate() { return startDate; }
    public LocalDateTime getEndDate() { return endDate; }
    public boolean isActive() { return active; }

    public static OfferDTO of(Long productId, BigDecimal discountPercent, LocalDateTime startDate, LocalDateTime endDate, boolean active) {
        return new OfferDTO(productId, discountPercent, null, null, startDate, endDate, active);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        OfferDTO offerDTO = (OfferDTO) o;
        return active == offerDTO.active &&
                Objects.equals(productId, offerDTO.productId) &&
                Objects.equals(discountPercent, offerDTO.discountPercent) &&
                Objects.equals(discountAmount, offerDTO.discountAmount) &&
                Objects.equals(description, offerDTO.description) &&
                Objects.equals(startDate, offerDTO.startDate) &&
                Objects.equals(endDate, offerDTO.endDate);
    }

    @Override
    public int hashCode() {
        return Objects.hash(productId, discountPercent, discountAmount, description, startDate, endDate, active);
    }

    @Override
    public String toString() {
        return "OfferDTO{" +
                "productId=" + productId +
                ", discountPercent=" + discountPercent +
                ", discountAmount=" + discountAmount +
                ", description='" + description + '\'' +
                ", startDate=" + startDate +
                ", endDate=" + endDate +
                ", active=" + active +
                '}';
    }

    public BigDecimal getDiscountAmount() {
        return discountAmount;
    }

    public Float getDiscountPercentage() {
        return discountPercent != null ? discountPercent.floatValue() : null;
    }

    public String getDescription() {
        return description;
    }
}
