// src/services/adminService.js
import apiClient from '../shared/services/apiClient';

const unwrap = (response) => response?.data?.data ?? response?.data ?? response;

export const adminService = {
  // Generic HTTP wrappers
  get: async (url, config) => unwrap(await apiClient.get(url, config)),
  post: async (url, data, config) => unwrap(await apiClient.post(url, data, config)),
  put: async (url, data, config) => unwrap(await apiClient.put(url, data, config)),
  patch: async (url, data, config) => unwrap(await apiClient.patch(url, data, config)),
  delete: async (url, config) => unwrap(await apiClient.delete(url, config)),

  // Dashboard
  getDashboardStats: async (period = '30days', startDate = null, endDate = null) =>
    unwrap(await apiClient.get('/admin/dashboard/metrics', { params: { period, startDate, endDate } })),
  getAlerts: async () => unwrap(await apiClient.get('/admin/dashboard/alerts')),
  getRevenueChart: async (months = 6) =>
    unwrap(await apiClient.get('/admin/dashboard/revenue-chart', { params: { months } })),
  getEvolutionChart: async (period = '30days', startDate = null, endDate = null) =>
    unwrap(await apiClient.get('/admin/dashboard/evolution-chart', { params: { period, startDate, endDate } })),
  getRecentOrders: async (limit = 5) =>
    unwrap(await apiClient.get('/admin/dashboard/recent-orders', { params: { limit } })),
  getRecentVendors: async (limit = 5) =>
    unwrap(await apiClient.get('/admin/dashboard/recent-vendors', { params: { limit } })),
  getRecentUsers: async (limit = 5) =>
    unwrap(await apiClient.get('/admin/dashboard/recent-users', { params: { limit } })),
  getTopProducts: async (limit = 5) =>
    unwrap(await apiClient.get('/admin/dashboard/top-products', { params: { limit } })),
  getTopVendors: async (limit = 5) =>
    unwrap(await apiClient.get('/admin/dashboard/top-vendors', { params: { limit } })),

  // Products
  getProducts: async (pageOrParams = 0, size = 100) => {
    const params = typeof pageOrParams === 'object' ? pageOrParams : { page: pageOrParams, size };
    return unwrap(await apiClient.get('/products', { params }));
  },
  getProduct: async (id) => unwrap(await apiClient.get(`/products/${id}`)),
  createProduct: async (data) => unwrap(await apiClient.post('/products', data)),
  updateProduct: async (id, data) => unwrap(await apiClient.put(`/products/${id}`, data)),
  deleteProduct: async (id) => unwrap(await apiClient.delete(`/products/${id}`)),
  uploadProductImage: async (productId, formData) =>
    unwrap(await apiClient.post(`/products/${productId}/images`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })),
  deleteProductImage: async (productId, imageId) =>
    unwrap(await apiClient.delete(`/products/${productId}/images/${imageId}`)),

  // Inventory
  getInventory: async (params = {}) => unwrap(await apiClient.get('/products', { params })),
  getProductInventory: async (id) => unwrap(await apiClient.get(`/products/${id}`)),
  getLowStockItems: async () => {
    const data = unwrap(await apiClient.get('/products', { params: { size: 100 } }));
    const items = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
    return items.filter((p) => Number(p.stock ?? 0) <= 5);
  },
  updateStock: async (id, stock) => unwrap(await apiClient.patch(`/products/${id}/stock`, { stock })),

  // Categories
  getCategories: async (params = {}) => unwrap(await apiClient.get('/categories', { params })),
  getCategory: async (id) => unwrap(await apiClient.get(`/categories/${id}`)),
  createCategory: async (data) => unwrap(await apiClient.post('/categories', data)),
  updateCategory: async (id, data) => unwrap(await apiClient.put(`/categories/${id}`, data)),
  deleteCategory: async (id) => unwrap(await apiClient.delete(`/categories/${id}`)),
  activateCategory: async (id) => unwrap(await apiClient.patch(`/categories/${id}/activate`)),
  deactivateCategory: async (id) => unwrap(await apiClient.patch(`/categories/${id}/deactivate`)),

  // Orders
  getOrders: async (params = {}) => unwrap(await apiClient.get('/orders', { params })),
  getOrder: async (id) => unwrap(await apiClient.get(`/orders/${id}`)),
  getOrderById: async (id) => unwrap(await apiClient.get(`/orders/${id}`)),
  updateOrder: async (id, data) => unwrap(await apiClient.patch(`/orders/${id}/status`, data)),
  updateOrderStatus: async (id, status) => unwrap(await apiClient.patch(`/orders/${id}/status`, { status })),
  cancelOrder: async (id) => unwrap(await apiClient.post(`/orders/${id}/cancel`)),
  deleteOrder: async (id) => unwrap(await apiClient.delete(`/orders/${id}`)),
  getOrderStats: async () => unwrap(await apiClient.get('/orders/stats')),

  // Customers / Users
  getCustomers: async (params = {}) => unwrap(await apiClient.get('/users', { params })),
  getUsers: async (params = {}) => unwrap(await apiClient.get('/users', { params })),
  getUser: async (id) => unwrap(await apiClient.get(`/users/${id}`)),
  getUserById: async (id) => unwrap(await apiClient.get(`/users/${id}`)),
  createUser: async (data) => unwrap(await apiClient.post('/users', data)),
  updateUser: async (id, data) => unwrap(await apiClient.put(`/users/${id}`, data)),
  deleteUser: async (id) => unwrap(await apiClient.delete(`/users/${id}`)),
  activateUser: async (id) => unwrap(await apiClient.patch(`/users/${id}/activate`)),
  deactivateUser: async (id) => unwrap(await apiClient.patch(`/users/${id}/deactivate`)),

  // Vendors
  getVendors: async (params = {}) => unwrap(await apiClient.get('/vendors/admin/all', { params })),
  getVendorsByStatus: async (status) => unwrap(await apiClient.get('/vendors/admin/all', { params: { status } })),
  getPendingVendors: async () => unwrap(await apiClient.get('/vendors/pending')),
  approveVendor: async (id) => unwrap(await apiClient.patch(`/vendors/${id}/approve`)),
  rejectVendor: async (id) => unwrap(await apiClient.patch(`/vendors/${id}/reject`)),
  suspendVendor: async (id) => unwrap(await apiClient.patch(`/vendors/${id}/suspend`)),
  reactivateVendor: async (id) => unwrap(await apiClient.patch(`/vendors/${id}/reactivate`)),
  deleteVendor: async (id) => unwrap(await apiClient.delete(`/vendors/${id}`)),

  // Coupons
  getCoupons: async (params = {}) => unwrap(await apiClient.get('/coupons', { params })),
  getCoupon: async (id) => unwrap(await apiClient.get(`/coupons/${id}`)),
  createCoupon: async (data) => unwrap(await apiClient.post('/coupons', data)),
  updateCoupon: async (id, data) => unwrap(await apiClient.put(`/coupons/${id}`, data)),
  deleteCoupon: async (id) => unwrap(await apiClient.delete(`/coupons/${id}`)),
  activateCoupon: async (id) => unwrap(await apiClient.patch(`/coupons/${id}/activate`)),
  deactivateCoupon: async (id) => unwrap(await apiClient.patch(`/coupons/${id}/deactivate`)),

  // Promotions (backed by discounted products)
  getPromotions: async () => unwrap(await apiClient.get('/products/promotions')),
  getPromotion: async (id) => unwrap(await apiClient.get(`/products/${id}`)),
  createPromotion: async (data) => unwrap(await apiClient.post('/products', data)),
  updatePromotion: async (id, data) => unwrap(await apiClient.put(`/products/${id}`, data)),
  deletePromotion: async (id) => unwrap(await apiClient.put(`/products/${id}`, { promotionPrice: null })),
  activatePromotion: async (id) => unwrap(await apiClient.put(`/products/${id}`, { active: true })),
  deactivatePromotion: async (id) => unwrap(await apiClient.put(`/products/${id}`, { active: false })),

  // Reviews
  getReviews: async (params = {}) => unwrap(await apiClient.get('/reviews', { params })),
  getReview: async (id) => unwrap(await apiClient.get(`/reviews/${id}`)),
  updateReview: async (id, data) => unwrap(await apiClient.put(`/reviews/${id}`, data)),
  deleteReview: async (id) => unwrap(await apiClient.delete(`/reviews/${id}`)),
  approveReview: async (id) => unwrap(await apiClient.patch(`/reviews/${id}/approve`)),
  rejectReview: async (id) => unwrap(await apiClient.patch(`/reviews/${id}/reject`)),

  // Disputes & Returns
  getDisputes: async () => unwrap(await apiClient.get('/admin/disputes')),
  interveneDispute: async (id, payload) => unwrap(await apiClient.post(`/admin/disputes/${id}/intervene`, payload)),
  getReturns: async () => unwrap(await apiClient.get('/admin/returns')),
  processReturn: async (id, payload) => unwrap(await apiClient.post(`/admin/returns/${id}/process`, payload)),

  // Notifications
  getAdminNotifications: async () => unwrap(await apiClient.get('/admin/notifications')),
  getLatestAdminNotifications: async () => unwrap(await apiClient.get('/admin/notifications/latest')),
  getAdminNotificationSummary: async () => unwrap(await apiClient.get('/admin/notifications/summary')),
  markAdminNotificationAsRead: async (id) => unwrap(await apiClient.patch(`/admin/notifications/${id}/read`)),
  markAllAdminNotificationsAsRead: async () => unwrap(await apiClient.patch('/admin/notifications/read-all')),
  deleteAdminNotification: async (id) => unwrap(await apiClient.delete(`/admin/notifications/${id}`)),

  // AI & Analytics
  getAiEmbeddingOverview: async (limit = 50) =>
    unwrap(await apiClient.get('/admin/ai/embeddings/overview', { params: { limit } })),
  getAiRecommendationPerformance: async () =>
    unwrap(await apiClient.get('/admin/analytics/ai-performance')),
  getSemanticSearchStats: async () => unwrap(await apiClient.get('/admin/analytics/semantic-search')),
  getPopularProducts: async () => unwrap(await apiClient.get('/admin/analytics/popular-products')),
  getProductTrends: async () => unwrap(await apiClient.get('/admin/analytics/product-trends')),
  getAiBusinessOpportunities: async () => unwrap(await apiClient.get('/admin/analytics/opportunities')),
  getAnalyticsChart: async (period = 'week') =>
    unwrap(await apiClient.get('/admin/analytics/chart', { params: { period } })),
  getAlgorithmPerformance: async () => unwrap(await apiClient.get('/admin/analytics/algorithms')),
  getTimeSeriesData: async (period = 'week') =>
    unwrap(await apiClient.get('/admin/analytics/time-series', { params: { period } })),
  getUserEngagement: async () => unwrap(await apiClient.get('/admin/analytics/engagement')),
};

export default adminService;
