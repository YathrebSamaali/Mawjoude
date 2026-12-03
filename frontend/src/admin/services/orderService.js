// src/admin/services/orderService.js
import adminService from '../../services/adminService';

/**
 * Service for order-related API calls
 * Extracted from useOrders hook for better separation of concerns
 */

export const orderService = {
  /**
   * Get all orders
   */
  async getOrders(params = {}) {
    return adminService.getOrders(params);
  },

  /**
   * Get a single order by ID
   */
  async getOrderById(id) {
    return adminService.getOrder(id);
  },

  /**
   * Update order status
   */
  async updateOrderStatus(id, status) {
    return adminService.updateOrderStatus(id, status);
  },

  /**
   * Update order
   */
  async updateOrder(id, orderData) {
    return adminService.updateOrder(id, orderData);
  },

  /**
   * Delete order
   */
  async deleteOrder(id) {
    return adminService.deleteOrder(id);
  },

  /**
   * Get order statistics
   */
  async getOrderStats(params = {}) {
    return adminService.getOrderStats(params);
  }
};

export default orderService;
