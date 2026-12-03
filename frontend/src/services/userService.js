// src/services/userService.js
import apiClient from '../shared/services/apiClient';

const unwrap = (response) => response?.data?.data ?? response?.data ?? response;

const userService = {
  async getProfile() {
    return unwrap(await apiClient.get('/users/me'));
  },

  async updateProfile(data) {
    return unwrap(await apiClient.put('/users/me', data));
  },

  async getCart() {
    return unwrap(await apiClient.get('/cart'));
  },

  async addToCart(productId, quantity = 1) {
    return unwrap(await apiClient.post('/cart/items', { productId, quantity }));
  },

  async updateCartItem(productId, quantity) {
    return unwrap(await apiClient.put(`/cart/items/${productId}`, { quantity }));
  },

  async removeFromCart(productId) {
    return unwrap(await apiClient.delete(`/cart/items/${productId}`));
  },

  async clearCart() {
    return unwrap(await apiClient.delete('/cart'));
  },

  async checkoutFromCart(payload) {
    return unwrap(await apiClient.post('/orders/checkout', payload));
  },

  async getMyOrders() {
    return unwrap(await apiClient.get('/orders/my'));
  },

  async getOrderById(id) {
    return unwrap(await apiClient.get(`/orders/${id}`));
  },

  async cancelOrder(id) {
    return unwrap(await apiClient.post(`/orders/${id}/cancel`));
  },

  async getWishlist() {
    return unwrap(await apiClient.get('/wishlist'));
  },

  async addToWishlist(productId) {
    return unwrap(await apiClient.post(`/wishlist/${productId}`));
  },

  async removeFromWishlist(productId) {
    return unwrap(await apiClient.delete(`/wishlist/${productId}`));
  },

  async getNotifications() {
    return unwrap(await apiClient.get('/users/me/notifications'));
  },
};

export { userService };
export default userService;
