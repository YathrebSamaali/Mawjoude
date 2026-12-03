import { beforeEach, describe, expect, it, vi } from 'vitest';
import recommendationService from './recommendationService';
import apiClient from '../shared/services/apiClient';

vi.mock('../shared/services/apiClient', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe('recommendationService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('requests personalized recommendations for a user', async () => {
    apiClient.get.mockResolvedValue({
      data: {
        success: true,
        message: 'ok',
        data: [{ id: 1, name: 'Produit recommandé' }],
      },
    });

    const result = await recommendationService.getUserRecommendations(42, 5);

    expect(apiClient.get).toHaveBeenCalledWith('/recommendations/user/42', { params: { topK: 5 } });
    expect(result).toEqual([{ id: 1, name: 'Produit recommandé' }]);
  });

  it('requests recommendations for the current cart', async () => {
    apiClient.post.mockResolvedValue({
      data: {
        success: true,
        message: 'ok',
        data: [{ id: 12, name: 'Produit complémentaire' }],
      },
    });

    const result = await recommendationService.getCartRecommendations([7, 9], 4);

    expect(apiClient.post).toHaveBeenCalledWith('/cart', {
      productIds: [7, 9],
      topK: 4,
    });
    expect(result).toEqual([{ id: 12, name: 'Produit complémentaire' }]);
  });

  it('sends the natural-language query and keeps relevance scores with products', async () => {
    apiClient.get.mockResolvedValueOnce({
      data: {
        data: {
          query: 'ordinateur pour programmer',
          results: [{ product: { id: 12, name: 'Laptop' }, score: 0.91 }],
        },
      },
    });

    const products = await recommendationService.semanticSearch(' ordinateur pour programmer ', 20);

    expect(apiClient.get).toHaveBeenCalledWith('/search/semantic', {
      params: { q: 'ordinateur pour programmer', topK: 20 },
    });
    expect(products).toEqual([{ id: 12, name: 'Laptop', semanticScore: 0.91 }]);
  });

  it('propagates backend errors so the page can show its error state', async () => {
    const error = new Error('service unavailable');
    apiClient.get.mockRejectedValueOnce(error);

    await expect(recommendationService.semanticSearch('casque')).rejects.toBe(error);
  });
});
