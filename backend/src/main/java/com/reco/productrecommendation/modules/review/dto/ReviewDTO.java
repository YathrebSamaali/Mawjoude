package com.reco.productrecommendation.modules.review.dto;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.Objects;

@Schema(description = "Avis produit (version professionnelle)")
public final class ReviewDTO {

    @Schema(description = "ID du produit concerné", example = "101", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotNull(message = "L'ID du produit est requis")
    private final Long productId;

    @Schema(description = "Note attribuée (1 à 5)", example = "4", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotNull(message = "La note est requise")
    @Min(value = 1, message = "La note doit être entre 1 et 5")
    @Max(value = 5, message = "La note doit être entre 1 et 5")
    private final int rating;

    @Schema(description = "Commentaire de l'utilisateur (10-2000 caractères)", example = "Très bon produit, je recommande !", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Le commentaire est requis")
    @Size(min = 10, max = 2000, message = "Le commentaire doit contenir entre 10 et 2000 caractères")
    private final String comment;

    @JsonCreator
    public ReviewDTO(
            @JsonProperty("productId") Long productId,
            @JsonProperty("rating") int rating,
            @JsonProperty("comment") String comment) {
        this.productId = Objects.requireNonNull(productId, "productId ne peut pas être nul");
        if (rating < 1 || rating > 5) {
            throw new IllegalArgumentException("rating doit être compris entre 1 et 5");
        }
        if (comment == null || comment.isBlank()) {
            throw new IllegalArgumentException("comment ne peut pas être vide");
        }
        if (comment.trim().length() < 10) {
            throw new IllegalArgumentException("comment doit contenir au moins 10 caractères");
        }
        if (comment.trim().length() > 2000) {
            throw new IllegalArgumentException("comment ne peut pas dépasser 2000 caractères");
        }
        this.rating = rating;
        this.comment = comment.trim();
    }

    public Long getProductId() { return productId; }
    public int getRating() { return rating; }
    public String getComment() { return comment; }

    public static ReviewDTO of(Long productId, int rating, String comment) {
        return new ReviewDTO(productId, rating, comment);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        ReviewDTO reviewDTO = (ReviewDTO) o;
        return rating == reviewDTO.rating &&
                Objects.equals(productId, reviewDTO.productId) &&
                Objects.equals(comment, reviewDTO.comment);
    }

    @Override
    public int hashCode() {
        return Objects.hash(productId, rating, comment);
    }

    @Override
    public String toString() {
        return "ReviewDTO{productId=" + productId + ", rating=" + rating + ", comment='" + comment + "'}";
    }
}
