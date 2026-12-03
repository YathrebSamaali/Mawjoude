import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '../shared/services/apiClient';
import { adminService } from './adminService';

vi.mock('../shared/services/apiClient', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('adminService coupon and promotion routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exposes AI admin read-only analytics metadata without mutating prices or promotions', async () => {
    apiClient.get
      .mockResolvedValueOnce({ data: { data: { recommendationScore: 96 } } })
      .mockResolvedValueOnce({ data: { data: { totalQueries: 10, semanticPrecision: 89 } } })
      .mockResolvedValueOnce({ data: { data: [{ productId: 1, name: 'Casque Bluetooth', score: 91 }] } })
      .mockResolvedValueOnce({ data: { data: [{ label: 'Audio', trend: '+12%' }] } })
      .mockResolvedValueOnce({ data: { data: [{ title: 'Bundle audio haut signal', score: 82 }] } });

    const performance = await adminService.getAiRecommendationPerformance();
    const semantic = await adminService.getSemanticSearchStats();
    const popular = await adminService.getPopularProducts();
    const trends = await adminService.getProductTrends();
    const opportunities = await adminService.getAiBusinessOpportunities();

    expect(performance).toEqual(expect.objectContaining({ recommendationScore: 96 }));
    expect(semantic).toEqual(expect.objectContaining({ totalQueries: 10 }));
    expect(popular).toEqual(expect.any(Array));
    expect(trends).toEqual(expect.any(Array));
    expect(opportunities).toEqual(expect.any(Array));
  });

  it('loads coupons from the admin coupon endpoint', async () => {
    apiClient.get.mockResolvedValueOnce({ data: { data: { items: [{ id: 1, code: 'SAVE10' }], total: 1, page: 0, size: 20, totalPages: 1 } } });

    const result = await adminService.getCoupons();

    expect(apiClient.get).toHaveBeenCalledWith('/admin/coupons', {
      params: { page: 0, size: 20, sortBy: 'createdAt', sortDir: 'desc' },
    });
    expect(result.items).toEqual([{ id: 1, code: 'SAVE10' }]);
  });

  it('loads promotions from the public promotion endpoint', async () => {
    apiClient.get.mockResolvedValueOnce({ data: { data: [{ id: 2, description: 'Flash sale' }] } });

    const result = await adminService.getPromotions();

    expect(apiClient.get).toHaveBeenCalledWith('/offers/active', undefined);
    expect(result).toEqual([{ id: 2, description: 'Flash sale' }]);
  });

  it('returns the promotion payload when the public endpoint responds successfully', async () => {
    apiClient.get.mockResolvedValueOnce({ data: { data: [{ id: 3, description: 'Weekend deal' }] } });

    const result = await adminService.getPromotions();

    expect(apiClient.get).toHaveBeenCalledWith('/offers/active', undefined);
    expect(result).toEqual([{ id: 3, description: 'Weekend deal' }]);
  });

  it('creates and deletes notifications through the notification endpoints', async () => {
    apiClient.post.mockResolvedValueOnce({
      data: { data: { id: 7, message: 'Bienvenue' } },
    });

    const created = await adminService.createNotification({ userId: 4, message: 'Bienvenue' });

    expect(apiClient.post).toHaveBeenCalledWith('/notifications', { userId: 4, message: 'Bienvenue' });
    expect(created).toEqual({ id: 7, message: 'Bienvenue' });

    apiClient.delete.mockResolvedValueOnce({ data: { data: { success: true } } });

    const removed = await adminService.deleteNotification(7);

    expect(apiClient.delete).toHaveBeenCalledWith('/notifications/7');
    expect(removed).toEqual({ success: true });
  });
});
