// src/admin/services/promotionService.js
import adminService from '../../services/adminService';

/**
 * Service for promotion-related API calls
 * Extracted from usePromotions hook for better separation of concerns
 */

export const promotionService = {
  /**
   * Get all promotions
   */
  async getPromotions(params = {}) {
    return adminService.getPromotions(params);
  },

  /**
   * Get a single promotion by ID
   */
  async getPromotionById(id) {
    return adminService.getPromotion(id);
  },

  /**
   * Create a new promotion
   */
  async createPromotion(promotionData) {
    return adminService.createPromotion(promotionData);
  },

  /**
   * Update promotion
   */
  async updatePromotion(id, promotionData) {
    return adminService.updatePromotion(id, promotionData);
  },

  /**
   * Delete promotion
   */
  async deletePromotion(id) {
    return adminService.deletePromotion(id);
  },

  /**
   * Toggle promotion status
   */
  async togglePromotionStatus(id, active) {
    return adminService.updatePromotion(id, { active });
  }
};

export default promotionService;
