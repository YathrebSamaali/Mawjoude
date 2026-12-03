// src/admin/services/categoryService.js
import adminService from '../../services/adminService';

/**
 * Service for category-related API calls
 * Extracted from useCategories hook for better separation of concerns
 */

export const categoryService = {
  /**
   * Get all categories
   */
  async getCategories(params = {}) {
    return adminService.getCategories(params);
  },

  /**
   * Get a single category by ID
   */
  async getCategoryById(id) {
    return adminService.getCategory(id);
  },

  /**
   * Create a new category
   */
  async createCategory(categoryData) {
    return adminService.createCategory(categoryData);
  },

  /**
   * Update category
   */
  async updateCategory(id, categoryData) {
    return adminService.updateCategory(id, categoryData);
  },

  /**
   * Delete category
   */
  async deleteCategory(id) {
    return adminService.deleteCategory(id);
  },

  /**
   * Toggle category status
   */
  async toggleCategoryStatus(id, active) {
    return adminService.updateCategory(id, { active });
  }
};

export default categoryService;
