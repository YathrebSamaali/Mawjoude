package com.reco.productrecommendation.modules.analytics.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.util.Objects;

@Schema(description = "Produit le plus vendu")
public final class BestSellingProductDTO {

    @Schema(description = "ID du produit", example = "123")
    private final Long productId;

    @Schema(description = "Nom du produit", example = "Chaussures de sport")
    private final String productName;

    @Schema(description = "Quantité vendue", example = "250")
    private final Long totalSold;

    @Schema(description = "Prix unitaire")
    private final BigDecimal price;

    public BestSellingProductDTO(Long productId, String productName, Long totalSold, BigDecimal price) {
        this.productId = productId;
        this.productName = productName;
        this.totalSold = totalSold;
        this.price = price;
    }

    public Long getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public Long getTotalSold() {
        return totalSold;
    }

    public BigDecimal getPrice() {
        return price;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        BestSellingProductDTO that = (BestSellingProductDTO) o;
        return Objects.equals(productId, that.productId) &&
                Objects.equals(productName, that.productName) &&
                Objects.equals(totalSold, that.totalSold) &&
                Objects.equals(price, that.price);
    }

    @Override
    public int hashCode() {
        return Objects.hash(productId, productName, totalSold, price);
    }

    @Override
    public String toString() {
        return "BestSellingProductDTO{" +
                "productId=" + productId +
                ", productName='" + productName + '\'' +
                ", totalSold=" + totalSold +
                ", price=" + price +
                '}';
    }
}
