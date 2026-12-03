// src/admin/services/customerService.js
import adminService from '../../services/adminService';

/**
 * Service for customer-related API calls
 * Extracted from useCustomers hook for better separation of concerns
 */

export const customerService = {
  /**
   * Get all customers
   */
  async getCustomers(params = {}) {
    return adminService.getCustomers(params);
  },

  /**
   * Get a single customer by ID
   */
  async getCustomerById(id) {
    return adminService.getUser(id);
  },

  /**
   * Create a new customer
   */
  async createCustomer(customerData) {
    return adminService.createUser(customerData);
  },

  /**
   * Update customer
   */
  async updateCustomer(id, customerData) {
    return adminService.updateUser(id, customerData);
  },

  /**
   * Delete customer
   */
  async deleteCustomer(id) {
    return adminService.deleteUser(id);
  },

  /**
   * Activate customer
   */
  async activateCustomer(id) {
    return adminService.activateUser(id);
  },

  /**
   * Deactivate customer
   */
  async deactivateCustomer(id) {
    return adminService.deactivateUser(id);
  },

  /**
   * Toggle customer status
   */
  async toggleCustomerStatus(id, active) {
    if (active) {
      return adminService.activateUser(id);
    } else {
      return adminService.deactivateUser(id);
    }
  }
};

export default customerService;
