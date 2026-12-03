import { describe, it, expect, vi, beforeEach } from 'vitest';
import userService from './userService';
import apiClient from '../shared/services/apiClient';

vi.mock('../shared/services/apiClient', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('userService cart API parsing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('unwraps ApiResponse payload for cart add requests', async () => {
    apiClient.post.mockResolvedValue({
      data: {
        success: true,
        message: 'Produit ajouté au panier',
        data: { id: 42, productId: 7, quantity: 1 },
      },
    });

    const result = await userService.addToCart(1, 7, 1);

    expect(result).toEqual({ id: 42, productId: 7, quantity: 1 });
  });

  it('fetches and updates user preferences through the dedicated endpoints', async () => {
    apiClient.get.mockResolvedValueOnce({
      data: { data: { theme: 'dark', language: 'fr' } },
    });

    const preferences = await userService.getPreferences();

    expect(apiClient.get).toHaveBeenCalledWith('/users/me/preferences');
    expect(preferences).toEqual({ theme: 'dark', language: 'fr' });

    apiClient.put.mockResolvedValueOnce({
      data: { data: { theme: 'light', language: 'fr' } },
    });

    const updated = await userService.updatePreferences({ theme: 'light' });

    expect(apiClient.put).toHaveBeenCalledWith('/users/me/preferences', { theme: 'light' });
    expect(updated).toEqual({ theme: 'light', language: 'fr' });
  });

  it('uploads a profile image using multipart form data', async () => {
    apiClient.post.mockResolvedValue({
      data: { data: { id: 1, profileImage: 'https://example.com/avatar.jpg' } },
    });

    const file = new File(['image'], 'avatar.jpg', { type: 'image/jpeg' });
    const result = await userService.updateProfileImage(file);

    expect(apiClient.post).toHaveBeenCalledWith('/users/me/profile-image', expect.any(FormData));
    expect(result).toMatchObject({ id: 1, avatar: 'https://example.com/avatar.jpg' });
  });
});
