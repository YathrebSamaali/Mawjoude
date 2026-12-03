import axios from 'axios';
import { API_BASE_URL } from '../shared/config/api';

// Créer une instance axios avec intercepteur pour gérer les erreurs d'authentification
const vendorAxios = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercepteur de réponse pour gérer les erreurs d'authentification
vendorAxios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      console.error('Token expiré ou invalide');
      localStorage.removeItem('vendorToken');
      localStorage.removeItem('vendorInfo');
      window.location.href = '/vendor/login';
    }
    return Promise.reject(error);
  }
);

const vendorService = {
  // Authentification
  register: async (vendorData) => {
    const response = await vendorAxios.post('/api/vendor/auth/register', vendorData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await vendorAxios.post('/api/vendor/auth/login', credentials);
    return response.data;
  },

  // Profil vendeur
  getMyProfile: async (token) => {
    const response = await vendorAxios.get('/api/vendors/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  updateMyProfile: async (token, vendorData) => {
    const response = await vendorAxios.put('/api/vendors/me', vendorData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Statistiques
  getMyStats: async (token) => {
    const response = await vendorAxios.get('/api/vendors/stats/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getMyAnalytics: async (token) => {
    const response = await vendorAxios.get('/api/vendors/stats/me/analytics', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Endpoints publics
  getActiveVendors: async (page = 0, size = 20) => {
    const response = await vendorAxios.get('/api/vendors', {
      params: { page, size }
    });
    return response.data;
  },

  getVerifiedVendors: async (page = 0, size = 20) => {
    const response = await vendorAxios.get('/api/vendors/verified', {
      params: { page, size }
    });
    return response.data;
  },

  getVendorById: async (vendorId) => {
    const response = await vendorAxios.get(`/api/vendors/${vendorId}`);
    return response.data;
  },

  // Dashboard Stats
  getVendorDashboardStats: async () => {
    const token = localStorage.getItem('vendorToken');
    const response = await vendorAxios.get('/api/vendors/dashboard/stats', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Notifications
  getLatestVendorNotifications: async (limit = 5) => {
    const token = localStorage.getItem('vendorToken');
    const response = await vendorAxios.get('/api/vendors/notifications/latest', {
      headers: { Authorization: `Bearer ${token}` },
      params: { limit }
    });
    return response.data;
  },

  getVendorNotificationSummary: async () => {
    const token = localStorage.getItem('vendorToken');
    const response = await vendorAxios.get('/api/vendors/notifications/summary', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  markAllVendorNotificationsAsRead: async () => {
    const token = localStorage.getItem('vendorToken');
    const response = await vendorAxios.post('/api/vendors/notifications/mark-all-read', {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  markVendorNotificationAsRead: async (notificationId) => {
    const token = localStorage.getItem('vendorToken');
    const response = await vendorAxios.patch(`/api/vendors/notifications/${notificationId}/read`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  deleteVendorNotification: async (notificationId) => {
    const token = localStorage.getItem('vendorToken');
    const response = await vendorAxios.delete(`/api/vendors/notifications/${notificationId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getVendorNotificationById: async (notificationId) => {
    const token = localStorage.getItem('vendorToken');
    const response = await vendorAxios.get(`/api/vendors/notifications/${notificationId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getVendorUnreadNotificationsCount: async () => {
    const token = localStorage.getItem('vendorToken');
    const response = await vendorAxios.get('/api/vendors/notifications/unread/count', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Products
  getMyProducts: async (token, page = 0, size = 20, sortBy = 'createdAt', sortDir = 'desc') => {
    const response = await vendorAxios.get('/api/vendors/products/my-products', {
      headers: { Authorization: `Bearer ${token}` },
      params: { page, size, sortBy, sortDir }
    });
    return response.data;
  },

  getMyProductById: async (token, productId) => {
    const response = await vendorAxios.get(`/api/vendors/products/my-products/${productId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  createMyProduct: async (token, productData) => {
    const response = await vendorAxios.post('/api/vendors/products/my-products', productData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  updateMyProduct: async (token, productId, productData) => {
    const response = await vendorAxios.put(`/api/vendors/products/my-products/${productId}`, productData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  deleteMyProduct: async (token, productId) => {
    const response = await vendorAxios.delete(`/api/vendors/products/my-products/${productId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  toggleProductActive: async (token, productId) => {
    const response = await vendorAxios.patch(`/api/vendors/products/my-products/${productId}/toggle-active`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Legacy methods for backward compatibility
  getVendorProducts: async (params = {}) => {
    const token = localStorage.getItem('vendorToken');
    return vendorService.getMyProducts(token, params.page, params.size);
  },

  createVendorProduct: async (productData) => {
    const token = localStorage.getItem('vendorToken');
    return vendorService.createMyProduct(token, productData);
  },

  updateVendorProduct: async (productId, productData) => {
    const token = localStorage.getItem('vendorToken');
    return vendorService.updateMyProduct(token, productId, productData);
  },

  deleteVendorProduct: async (productId) => {
    const token = localStorage.getItem('vendorToken');
    return vendorService.deleteMyProduct(token, productId);
  },

  // Orders
  getMyOrders: async (token, page = 0, size = 20, sortBy = 'createdAt', sortDir = 'desc') => {
    const response = await vendorAxios.get('/api/vendors/orders/my-orders', {
      headers: { Authorization: `Bearer ${token}` },
      params: { page, size, sortBy, sortDir }
    });
    return response.data;
  },

  getMyOrderById: async (token, orderId) => {
    const response = await vendorAxios.get(`/api/vendors/orders/my-orders/${orderId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  updateOrderStatus: async (token, orderId, status) => {
    const response = await vendorAxios.patch(`/api/vendors/orders/my-orders/${orderId}/status`, null, {
      headers: { Authorization: `Bearer ${token}` },
      params: { status }
    });
    return response.data;
  },

  // Legacy methods for backward compatibility
  getVendorOrders: async (params = {}) => {
    const token = localStorage.getItem('vendorToken');
    return vendorService.getMyOrders(token, params.page, params.size);
  },

  updateVendorOrderStatus: async (orderId, status) => {
    const token = localStorage.getItem('vendorToken');
    return vendorService.updateOrderStatus(token, orderId, status);
  },

  // Stock
  getVendorStock: async (params = {}) => {
    const token = localStorage.getItem('vendorToken');
    const response = await vendorAxios.get('/api/vendors/stock', {
      headers: { Authorization: `Bearer ${token}` },
      params
    });
    return response.data;
  },

  updateVendorStock: async (productId, stockData) => {
    const token = localStorage.getItem('vendorToken');
    const response = await vendorAxios.put(`/api/vendors/stock/${productId}`, stockData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Customers
  getVendorCustomers: async (params = {}) => {
    const token = localStorage.getItem('vendorToken');
    const response = await vendorAxios.get('/api/vendors/customers', {
      headers: { Authorization: `Bearer ${token}` },
      params
    });
    return response.data;
  },

  // Reviews
  getVendorReviews: async (params = {}) => {
    const token = localStorage.getItem('vendorToken');
    const response = await vendorAxios.get('/api/vendors/reviews', {
      headers: { Authorization: `Bearer ${token}` },
      params
    });
    return response.data;
  },

  respondToReview: async (reviewId, response) => {
    const token = localStorage.getItem('vendorToken');
    const axiosResponse = await vendorAxios.post(`/api/vendors/reviews/my-reviews/${reviewId}/respond`, { response }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return axiosResponse.data;
  },

  removeReviewResponse: async (reviewId) => {
    const token = localStorage.getItem('vendorToken');
    const axiosResponse = await vendorAxios.delete(`/api/vendors/reviews/my-reviews/${reviewId}/response`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return axiosResponse.data;
  },

  // Reviews - Using vendor-specific endpoint
  getMyReviews: async (token, page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc') => {
    const response = await vendorAxios.get('/api/vendors/reviews/my-reviews', {
      headers: { Authorization: `Bearer ${token}` },
      params: { page, size, sortBy, sortDir }
    });
    return response.data;
  },

  approveMyReview: async (token, reviewId) => {
    const response = await vendorAxios.patch(`/api/vendors/reviews/my-reviews/${reviewId}/approve`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  rejectMyReview: async (token, reviewId) => {
    const response = await vendorAxios.patch(`/api/vendors/reviews/my-reviews/${reviewId}/reject`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  deleteMyReview: async (token, reviewId) => {
    const response = await vendorAxios.delete(`/api/vendors/reviews/my-reviews/${reviewId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Coupons - Using vendor-specific endpoints
  getMyCoupons: async (token, page = 0, size = 20, sortBy = 'createdAt', sortDir = 'desc') => {
    const response = await vendorAxios.get('/api/coupons/vendor/my-coupons', {
      headers: { Authorization: `Bearer ${token}` },
      params: { page, size, sortBy, sortDir }
    });
    return response.data;
  },

  createMyCoupon: async (token, couponData) => {
    const response = await vendorAxios.post('/api/coupons/vendor', couponData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  updateMyCoupon: async (token, couponId, couponData) => {
    const response = await vendorAxios.put(`/api/coupons/vendor/${couponId}`, couponData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  deleteMyCoupon: async (token, couponId) => {
    const response = await vendorAxios.delete(`/api/coupons/vendor/${couponId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  activateMyCoupon: async (token, couponId) => {
    const response = await vendorAxios.patch(`/api/coupons/vendor/${couponId}/activate`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  deactivateMyCoupon: async (token, couponId) => {
    const response = await vendorAxios.patch(`/api/coupons/vendor/${couponId}/deactivate`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Wishlist - Using vendor-specific endpoint
  getMyWishlist: async (token, page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc') => {
    const response = await vendorAxios.get('/api/wishlist/vendor', {
      headers: { Authorization: `Bearer ${token}` },
      params: { page, size, sortBy, sortDir }
    });
    return response.data;
  },

  getMyWishlistStats: async (token, page = 0, size = 10) => {
    const response = await vendorAxios.get('/api/wishlist/vendor/stats', {
      headers: { Authorization: `Bearer ${token}` },
      params: { page, size }
    });
    return response.data;
  },

  // Customers - Using vendor-specific endpoint
  getMyCustomers: async (token, page = 0, size = 20, sortBy = 'orderDate', sortDir = 'desc') => {
    const response = await vendorAxios.get('/api/vendors/customers/my-customers', {
      headers: { Authorization: `Bearer ${token}` },
      params: { page, size, sortBy, sortDir }
    });
    return response.data;
  },

  getMyCustomerDetails: async (token, customerId) => {
    const response = await vendorAxios.get(`/api/vendors/customers/my-customers/${customerId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getMyCustomerOrders: async (token, customerId, page = 0, size = 20, sortBy = 'createdAt', sortDir = 'desc') => {
    const response = await vendorAxios.get(`/api/vendors/customers/my-customers/${customerId}/orders`, {
      headers: { Authorization: `Bearer ${token}` },
      params: { page, size, sortBy, sortDir }
    });
    return response.data;
  },

  // Stock Management - Using VendorProductController endpoints
  increaseMyProductStock: async (token, productId, quantity) => {
    const response = await vendorAxios.patch(`/api/vendors/products/my-products/${productId}/stock/increase`, null, {
      headers: { Authorization: `Bearer ${token}` },
      params: { quantity }
    });
    return response.data;
  },

  decreaseMyProductStock: async (token, productId, quantity) => {
    const response = await vendorAxios.patch(`/api/vendors/products/my-products/${productId}/stock/decrease`, null, {
      headers: { Authorization: `Bearer ${token}` },
      params: { quantity }
    });
    return response.data;
  },

  updateMyProductStockThresholds: async (token, productId, minStock, maxStock) => {
    const response = await vendorAxios.patch(`/api/vendors/products/my-products/${productId}/stock/thresholds`, null, {
      headers: { Authorization: `Bearer ${token}` },
      params: { minStock, maxStock }
    });
    return response.data;
  },

  // Low Stock Products
  getMyLowStockProducts: async (token, threshold = 5, limit = 10) => {
    const response = await vendorAxios.get('/api/vendors/products/my-products/low-stock', {
      headers: { Authorization: `Bearer ${token}` },
      params: { threshold, limit }
    });
    return response.data;
  },

  // Best Selling Products
  getMyBestSellingProducts: async (token, limit = 5) => {
    const response = await vendorAxios.get('/api/vendors/products/my-products/best-selling', {
      headers: { Authorization: `Bearer ${token}` },
      params: { limit }
    });
    return response.data;
  },

  // Image Management
  getMyProductImages: async (token, productId) => {
    const response = await vendorAxios.get(`/api/vendors/products/my-products/${productId}/images`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  addImageToMyProduct: async (token, productId, imageUrl, isPrimary = false) => {
    const response = await vendorAxios.post(`/api/vendors/products/my-products/${productId}/images`, null, {
      headers: { Authorization: `Bearer ${token}` },
      params: { imageUrl, isPrimary }
    });
    return response.data;
  },

  updateMyProductImage: async (token, productId, imageId, imageUrl, isPrimary = false) => {
    const response = await vendorAxios.put(`/api/vendors/products/my-products/${productId}/images/${imageId}`, null, {
      headers: { Authorization: `Bearer ${token}` },
      params: { imageUrl, isPrimary }
    });
    return response.data;
  },

  deleteMyProductImage: async (token, productId, imageId) => {
    const response = await vendorAxios.delete(`/api/vendors/products/my-products/${productId}/images/${imageId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Stats
  getMyStats: async (token) => {
    const response = await vendorAxios.get('/api/vendors/stats/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Analytics
  getMyAnalytics: async (token) => {
    const response = await vendorAxios.get('/api/vendors/stats/me/analytics', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Time-series statistics with period filtering
  getMyTimeSeriesStats: async (token, period = '30d') => {
    const response = await vendorAxios.get('/api/vendors/stats/me/timeseries', {
      headers: { Authorization: `Bearer ${token}` },
      params: { period }
    });
    return response.data;
  },

  // Product performance (best/worst sellers)
  getMyProductPerformance: async (token, type = 'best', limit = 10) => {
    const response = await vendorAxios.get('/api/vendors/stats/me/products/performance', {
      headers: { Authorization: `Bearer ${token}` },
      params: { type, limit }
    });
    return response.data;
  },

  // Sales by category
  getMySalesByCategory: async (token) => {
    const response = await vendorAxios.get('/api/vendors/stats/me/sales/by-category', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Password change
  changePassword: async (token, passwordData) => {
    const response = await vendorAxios.put('/api/vendors/me/password', passwordData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  }
};

export default vendorService;
