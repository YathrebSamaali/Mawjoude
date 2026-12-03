// src/admin/services/couponService.js
import adminService from '../../services/adminService';

/**
 * Service for coupon-related API calls
 * Extracted from useCoupons hook for better separation of concerns
 */

export const couponService = {
  /**
   * Get all coupons
   */
  async getCoupons(params = {}) {
    return adminService.getCoupons(params);
  },

  /**
   * Get a single coupon by ID
   */
  async getCouponById(id) {
    return adminService.getCoupon(id);
  },

  /**
   * Create a new coupon
   */
  async createCoupon(couponData) {
    return adminService.createCoupon(couponData);
  },

  /**
   * Update coupon
   */
  async updateCoupon(id, couponData) {
    return adminService.updateCoupon(id, couponData);
  },

  /**
   * Delete coupon
   */
  async deleteCoupon(id) {
    return adminService.deleteCoupon(id);
  },

  /**
   * Toggle coupon status
   */
  async toggleCouponStatus(id, active) {
    return adminService.updateCoupon(id, { active });
  }
};

export default couponService;
