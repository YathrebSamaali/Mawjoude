// src/services/uploadService.js
import apiClient from '../shared/services/apiClient';
import { normalizeImageUrl } from '../shared/utils/imageUtils';

const unwrap = (response) => response?.data?.data ?? response?.data ?? response;

const uploadService = {
  validateImageFile(file) {
    if (!file) return { valid: false, error: 'Aucun fichier sélectionné' };
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      return { valid: false, error: 'Format non supporté (JPG, PNG, WEBP uniquement)' };
    }
    if (file.size > 5 * 1024 * 1024) {
      return { valid: false, error: 'Taille maximale dépassée (5 Mo)' };
    }
    return { valid: true, error: null };
  },

  createPreviewUrl(file) {
    return URL.createObjectURL(file);
  },

  revokePreviewUrl(url) {
    if (url && String(url).startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
  },

  normalizeImageUrls(images = []) {
    return (Array.isArray(images) ? images : []).map((img) => ({
      ...img,
      url: normalizeImageUrl(img.imageUrl || img.url),
      imageUrl: normalizeImageUrl(img.imageUrl || img.url),
    }));
  },

  async getProductImages(productId) {
    return unwrap(await apiClient.get(`/products/${productId}/images`));
  },

  async uploadProductImage(productId, file) {
    const formData = new FormData();
    formData.append('files', file);
    return unwrap(
      await apiClient.post(`/products/${productId}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    );
  },

  async uploadProductImages(productId, files = []) {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('files', file));
    return unwrap(
      await apiClient.post(`/products/${productId}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    );
  },

  async deleteProductImage(productId, imageId) {
    return unwrap(await apiClient.delete(`/products/${productId}/images/${imageId}`));
  },

  async setPrimaryImage(productId, imageId) {
    return unwrap(await apiClient.patch(`/products/${productId}/images/${imageId}/primary`));
  },
};

export { uploadService };
export default uploadService;
