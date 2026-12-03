// src/admin/services/automationService.js
import adminService from '../../services/adminService';

/**
 * Service for n8n workflow automation API calls
 * Handles workflow management, execution, and monitoring
 */

export const automationService = {
  /**
   * Get all workflows
   */
  async getWorkflows(params = {}) {
    // This would connect to your n8n instance API
    // For now, return mock data structure
    return adminService.get('/api/automation/workflows', { params });
  },

  /**
   * Get a single workflow by ID
   */
  async getWorkflowById(id) {
    return adminService.get(`/api/automation/workflows/${id}`);
  },

  /**
   * Create a new workflow
   */
  async createWorkflow(workflowData) {
    return adminService.post('/api/automation/workflows', workflowData);
  },

  /**
   * Update workflow
   */
  async updateWorkflow(id, workflowData) {
    return adminService.put(`/api/automation/workflows/${id}`, workflowData);
  },

  /**
   * Delete workflow
   */
  async deleteWorkflow(id) {
    return adminService.delete(`/api/automation/workflows/${id}`);
  },

  /**
   * Toggle workflow status (active/inactive)
   */
  async toggleWorkflowStatus(id, active) {
    return adminService.patch(`/api/automation/workflows/${id}/status`, { active });
  },

  /**
   * Execute workflow manually
   */
  async executeWorkflow(id, data = {}) {
    return adminService.post(`/api/automation/workflows/${id}/execute`, data);
  },

  /**
   * Get workflow execution history
   */
  async getWorkflowExecutions(workflowId, params = {}) {
    return adminService.get(`/api/automation/workflows/${workflowId}/executions`, { params });
  },

  /**
   * Get workflow statistics
   */
  async getWorkflowStats(params = {}) {
    return adminService.get('/api/automation/workflows/stats', { params });
  },

  /**
   * Test workflow webhook
   */
  async testWebhook(workflowId) {
    return adminService.post(`/api/automation/workflows/${workflowId}/test-webhook`);
  }
};

export default automationService;
