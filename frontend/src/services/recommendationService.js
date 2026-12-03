import apiClient from '../shared/services/apiClient';

const unwrapApiResponse = (response) => response?.data?.data ?? response?.data ?? response;

const asList = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.recommendations)) return payload.recommendations;
  return [];
};

const recommendationService = {
  async getUserRecommendations(userId, topK = 10) {
    if (!userId) return [];
    try {
      const response = await apiClient.get(`/recommendations/user/${userId}`, { params: { topK } });
      return asList(unwrapApiResponse(response));
    } catch (error) {
      console.warn('Unable to load user recommendations', error);
      return [];
    }
  },

  async getProductRecommendations(productId, topK = 10) {
    if (!productId) return [];
    try {
      const response = await apiClient.get(`/recommendations/product/${productId}`, { params: { topK } });
      return asList(unwrapApiResponse(response));
    } catch (error) {
      console.warn('Unable to load product recommendations', error);
      return [];
    }
  },

  async getPopularProducts(topK = 10) {
    try {
      const response = await apiClient.get('/recommendations/popular', { params: { topK } });
      return asList(unwrapApiResponse(response));
    } catch (error) {
      console.warn('Unable to load popular recommendations', error);
      return [];
    }
  },

  async getTrendingProducts(topK = 10) {
    try {
      const response = await apiClient.get('/recommendations/trending', { params: { topK } });
      return asList(unwrapApiResponse(response));
    } catch (error) {
      console.warn('Unable to load trending recommendations', error);
      return [];
    }
  },

  async getFrequentlyBoughtTogether(productId, topK = 4) {
    return this.getProductRecommendations(productId, topK);
  },

  async getCartRecommendations(productIds = [], topK = 10) {
    if (!Array.isArray(productIds) || productIds.length === 0) return [];
    try {
      const response = await apiClient.post('/cart', { productIds, topK });
      return asList(unwrapApiResponse(response));
    } catch (error) {
      console.warn('Unable to load cart recommendations', error);
      return [];
    }
  },

  async semanticSearch(query, topK = 10) {
    if (!query || !query.trim()) return [];
    const response = await apiClient.get('/search/semantic', {
      params: {
        q: query.trim(),
        topK,
      },
    });
    return asList(unwrapApiResponse(response)).map((item) => (
      item?.product
        ? { ...item.product, semanticScore: item.score }
        : item
    ));
  },
};

export default recommendationService;
