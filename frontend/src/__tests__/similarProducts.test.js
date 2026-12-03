import { describe, expect, it } from 'vitest';
import { getSimilarProducts } from '../public/pages/Products/similarProducts';

describe('getSimilarProducts', () => {
  it('prioritizes products with the same category, brand and shared attributes', () => {
    const currentProduct = {
      id: 10,
      name: 'iPhone 15 Pro Max',
      category: 'Électronique',
      brand: 'Apple',
      tags: ['smartphone', '5g'],
      attributes: ['128 Go', 'Titanium'],
      features: ['Écran OLED', 'Processeur puissant'],
    };

    const candidates = [
      {
        id: 11,
        name: 'iPhone 15',
        category: 'Électronique',
        brand: 'Apple',
        tags: ['smartphone', '5g'],
        attributes: ['128 Go'],
        features: ['Écran OLED'],
      },
      {
        id: 12,
        name: 'Casque sans fil',
        category: 'Audio',
        brand: 'Sony',
        tags: ['audio'],
        attributes: ['Bluetooth'],
        features: ['Sans fil'],
      },
    ];

    const result = getSimilarProducts(currentProduct, candidates, { limit: 4 });

    expect(result[0].id).toBe(11);
    expect(result).toHaveLength(1);
  });

  it('returns products matching the same category even when the brand and tags are sparse', () => {
    const currentProduct = {
      id: 10,
      name: 'Smartphone Pro 5G',
      category: 'Électronique',
      brand: 'Apple',
      tags: ['mobile'],
    };

    const candidates = [
      {
        id: 11,
        name: 'Smartphone sans marque',
        category: 'Électronique',
        images: [{ imageUrl: '/uploads/products/1.jpg' }],
      },
      {
        id: 12,
        name: 'Tapis de salon',
        category: 'Maison',
        brand: 'Zara',
        tags: ['décoration'],
      },
    ];

    const result = getSimilarProducts(currentProduct, candidates, { limit: 4 });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(11);
    expect(result[0].imageUrl).toBe('/uploads/products/1.jpg');
  });

  it('returns an empty list when no relevant similarity signals exist', () => {
    const currentProduct = {
      id: 10,
      name: 'Chaise de bureau',
      category: 'Maison',
      brand: 'IKEA',
      tags: ['mobilier'],
      attributes: ['blanche'],
      features: ['ergonomique'],
    };

    const candidates = [
      {
        id: 11,
        name: 'Tapis de salon',
        category: 'Maison',
        brand: 'Zara',
        tags: ['décoration'],
        attributes: ['rouge'],
        features: ['design'],
      },
    ];

    expect(getSimilarProducts(currentProduct, candidates)).toEqual([]);
  });
});
