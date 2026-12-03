package com.reco.productrecommendation.modules.review.domain.event;

import java.time.LocalDateTime;

/**
 * Événement de domaine : Avis client créé
 * Permet aux vendeurs d'être notifiés des nouveaux avis sur leurs produits
 */
public class ReviewCreatedEvent {
    private final Long reviewId;
    private final Long productId;
    private final Long vendorId;
    private final Long userId;
    private final String userName;
    private final int rating;
    private final String comment;
    private final LocalDateTime createdAt;

    public ReviewCreatedEvent(Long reviewId, Long productId, Long vendorId, Long userId, 
                               String userName, int rating, String comment, LocalDateTime createdAt) {
        this.reviewId = reviewId;
        this.productId = productId;
        this.vendorId = vendorId;
        this.userId = userId;
        this.userName = userName;
        this.rating = rating;
        this.comment = comment;
        this.createdAt = createdAt;
    }

    public Long getReviewId() { return reviewId; }
    public Long getProductId() { return productId; }
    public Long getVendorId() { return vendorId; }
    public Long getUserId() { return userId; }
    public String getUserName() { return userName; }
    public int getRating() { return rating; }
    public String getComment() { return comment; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
