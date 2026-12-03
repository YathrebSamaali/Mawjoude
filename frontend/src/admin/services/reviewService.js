// src/admin/services/reviewService.js
import adminService from '../../services/adminService';

/**
 * Service for review-related API calls
 * Extracted from useReviews hook for better separation of concerns
 */

export const reviewService = {
  /**
   * Get all reviews
   */
  async getReviews(params = {}) {
    return adminService.getReviews(params);
  },

  /**
   * Get a single review by ID
   */
  async getReviewById(id) {
    return adminService.getReview(id);
  },

  /**
   * Update review
   */
  async updateReview(id, reviewData) {
    return adminService.updateReview(id, reviewData);
  },

  /**
   * Delete review
   */
  async deleteReview(id) {
    return adminService.deleteReview(id);
  },

  /**
   * Approve review
   */
  async approveReview(id) {
    return adminService.approveReview(id);
  },

  /**
   * Reject review
   */
  async rejectReview(id) {
    return adminService.rejectReview(id);
  }
};

export default reviewService;
