import { describe, expect, it } from 'vitest';
import { mapApiProductToPromotion } from '../shared/utils/promotionUtils';

describe('promotion utils', () => {
  it('maps discounted products into promotion cards with the right discount', () => {
    const product = {
      id: 42,
      name: 'Écouteurs sans fil',
      category: 'Électronique',
      price: 200,
      promotionPrice: 140,
      ratingAvg: 4.8,
      ratingCount: 12,
      stock: 8,
      thumbnailUrl: '/images/headphones.jpg',
    };

    const promotion = mapApiProductToPromotion(product);

    expect(promotion.discount).toBe(30);
    expect(promotion.price).toBe(140);
    expect(promotion.originalPrice).toBe(200);
    expect(promotion.isFlashSale).toBe(true);
    expect(promotion.imageUrl).toBe('/images/headphones.jpg');
  });

  it('does not create a promotion when the product is not discounted', () => {
    const product = {
      id: 7,
      name: 'Chargeur USB',
      category: 'Accessoires',
      price: 25,
      promotionPrice: 25,
    };

    const promotion = mapApiProductToPromotion(product);

    expect(promotion.discount).toBe(0);
    expect(promotion.originalPrice).toBeNull();
  });
});
