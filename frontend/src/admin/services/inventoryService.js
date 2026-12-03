// src/admin/services/inventoryService.js
import adminService from '../../services/adminService';

/**
 * Service for inventory-related API calls
 * Extracted from useInventory hook for better separation of concerns
 */

export const inventoryService = {
  /**
   * Get all inventory items
   */
  async getInventory(params = {}) {
    return adminService.getInventory(params);
  },

  /**
   * Get inventory for a specific product
   */
  async getProductInventory(productId) {
    return adminService.getProductInventory(productId);
  },

  /**
   * Update stock level
   */
  async updateStock(productId, stockData) {
    return adminService.updateStock(productId, stockData);
  },

  /**
   * Get low stock items
   */
  async getLowStockItems(threshold = 10) {
    return adminService.getLowStockItems(threshold);
  }
};

export default inventoryService;
