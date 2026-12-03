import { beforeEach, describe, expect, it, vi } from 'vitest';
import realApiService from './realApiService';
import apiClient from '../shared/services/apiClient';

vi.mock('../shared/services/apiClient', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe('realApiService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('unwraps the backend ApiResponse payload for products', async () => {
    apiClient.get.mockResolvedValue({
      data: {
        success: true,
        message: 'ok',
        data: {
          content: [{ id: 1, name: 'Produit' }],
          totalElements: 1,
        },
        status: 200,
      },
    });

    const result = await realApiService.getProducts(0, 10);

    expect(apiClient.get).toHaveBeenCalledWith('/products', { params: { page: 0, size: 10 } });
    expect(result).toEqual({
      content: [{ id: 1, name: 'Produit' }],
      totalElements: 1,
    });
  });

  it('loads all product pages without exceeding the API page size limit', async () => {
    apiClient.get
      .mockResolvedValueOnce({
        data: {
          data: {
            content: [{ id: 1, name: 'Produit 1' }],
            totalElements: 2,
            totalPages: 2,
          },
        },
      })
      .mockResolvedValueOnce({
        data: {
          data: {
            content: [{ id: 2, name: 'Produit 2' }],
            totalElements: 2,
            totalPages: 2,
          },
        },
      });

    const result = await realApiService.getAllProducts(500);

    expect(apiClient.get).toHaveBeenNthCalledWith(1, '/products', { params: { page: 0, size: 100 } });
    expect(apiClient.get).toHaveBeenNthCalledWith(2, '/products', { params: { page: 1, size: 100 } });
    expect(result).toEqual([
      { id: 1, name: 'Produit 1' },
      { id: 2, name: 'Produit 2' },
    ]);
  });
});
