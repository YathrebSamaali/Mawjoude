// src/admin/services/productService.js
import adminService from '../../services/adminService';

/**
 * Service for product-related API calls
 * Extracted from useProducts hook for better separation of concerns
 */

export const productService = {
  /**
   * Get all products
   */
  async getProducts(params = {}) {
    return adminService.getProducts(params);
  },

  /**
   * Get a single product by ID
   */
  async getProductById(id) {
    return adminService.getProduct(id);
  },

  /**
   * Create a new product
   */
  async createProduct(productData) {
    return adminService.createProduct(productData);
  },

  /**
   * Update an existing product
   */
  async updateProduct(id, productData) {
    return adminService.updateProduct(id, productData);
  },

  /**
   * Delete a product
   */
  async deleteProduct(id) {
    return adminService.deleteProduct(id);
  },

  /**
   * Toggle product status (active/inactive)
   */
  async toggleProductStatus(id, active) {
    return adminService.updateProduct(id, { active });
  },

  /**
   * Upload product image
   */
  async uploadProductImage(productId, imageData) {
    return adminService.uploadProductImage(productId, imageData);
  },

  /**
   * Delete product image
   */
  async deleteProductImage(productId, imageId) {
    return adminService.deleteProductImage(productId, imageId);
  }
};

export default productService;
