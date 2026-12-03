// src/services/realApiService.js
import apiClient from '../shared/services/apiClient';

const unwrap = (response) => response?.data?.data ?? response?.data ?? response;

const realApiService = {
  async login(email, password, options = {}) {
    const role = options.role || (options.admin ? 'admin' : options.vendor ? 'vendor' : 'user');
    const endpoint =
      role === 'admin'
        ? '/admin/auth/login'
        : role === 'vendor'
          ? '/vendor/auth/login'
          : '/auth/login';
    const res = await apiClient.post(endpoint, { email, password });
    return unwrap(res);
  },

  async register(userData) {
    const res = await apiClient.post('/auth/register', userData);
    return unwrap(res);
  },

  async registerVendor(vendorData) {
    const res = await apiClient.post('/vendor/auth/register', vendorData);
    return unwrap(res);
  },

  async logout(refreshToken, role = 'user') {
    const endpoint =
      role === 'admin' ? '/admin/auth/logout' : role === 'vendor' ? '/vendor/auth/logout' : '/auth/logout';
    const res = await apiClient.post(endpoint, { refreshToken });
    return unwrap(res);
  },

  async getCurrentUser(role = 'user') {
    const endpoint =
      role === 'admin' ? '/admin/auth/profile' : role === 'vendor' ? '/vendors/me' : '/users/me';
    const res = await apiClient.get(endpoint);
    return unwrap(res);
  },

  async getProducts(params = {}) {
    const res = await apiClient.get('/products', { params });
    return unwrap(res);
  },

  async getProductById(id) {
    const res = await apiClient.get(`/products/${id}`);
    return unwrap(res);
  },

  async getPromotions() {
    const res = await apiClient.get('/products/promotions');
    return unwrap(res);
  },

  async getCategories() {
    const res = await apiClient.get('/categories');
    return unwrap(res);
  },

  async getCategoryTree() {
    const res = await apiClient.get('/categories/tree');
    return unwrap(res);
  },

  async getVendors() {
    const res = await apiClient.get('/vendors');
    return unwrap(res);
  },

  async getVendorById(id) {
    const res = await apiClient.get(`/vendors/${id}`);
    return unwrap(res);
  },

  async getRecommendationsForYou(limit = 8) {
    const res = await apiClient.get('/recommendations/for-you', { params: { limit } });
    return unwrap(res);
  },

  async getTrendingProducts(limit = 8) {
    const res = await apiClient.get('/recommendations/trending', { params: { limit } });
    return unwrap(res);
  },

  async getSimilarProducts(productId, limit = 4) {
    const res = await apiClient.get(`/recommendations/similar/${productId}`, { params: { limit } });
    return unwrap(res);
  },

  async semanticSearch(q) {
    const res = await apiClient.get('/recommendations/search', { params: { q } });
    return unwrap(res);
  },

  async getProductReviews(productId) {
    const res = await apiClient.get(`/reviews/product/${productId}`);
    return unwrap(res);
  },

  async createReview(payload) {
    const res = await apiClient.post('/reviews', payload);
    return unwrap(res);
  },
};

export { realApiService };
export default realApiService;
