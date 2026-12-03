package com.reco.productrecommendation.modules.review.mapper;

import com.reco.productrecommendation.modules.review.dto.ReviewDTO;
import com.reco.productrecommendation.modules.review.dto.ReviewResponseDTO;
import com.reco.productrecommendation.modules.review.entity.Review;
import org.springframework.stereotype.Component;

@Component
public class ReviewMapper {

    public ReviewDTO toDTO(Review review) {
        if (review == null) {
            return null;
        }

        return new ReviewDTO(
                review.getProduct() != null ? review.getProduct().getId() : null,
                review.getRating(),
                review.getComment()
        );
    }

    public ReviewResponseDTO toResponseDTO(Review review) {
        if (review == null) {
            return null;
        }

        return new ReviewResponseDTO(
                review.getId(),
                review.getProduct() != null ? review.getProduct().getId() : null,
                review.getProduct() != null ? review.getProduct().getName() : null,
                review.getRating(),
                review.getComment(),
                review.getUser() != null ? review.getUser().getEmail() : null,
                review.getUser() != null ? review.getUser().getName() : null,
                review.isApproved(),
                review.isReported(),
                review.getVendorResponse(),
                review.getVendorResponseAt(),
                review.getCreatedAt()
        );
    }

    public Review toEntity(ReviewDTO dto) {
        if (dto == null) {
            return null;
        }

        Review review = new Review();
        review.setRating(dto.getRating());
        review.setComment(dto.getComment());
        return review;
    }
}

