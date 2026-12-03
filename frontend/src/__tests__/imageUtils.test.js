import { describe, expect, it } from 'vitest';
import { getAllProductImages, getMainProductImage, normalizeImageUrl } from '../shared/utils/imageUtils';

describe('imageUtils', () => {
  it('normalizes legacy product paths to the uploads endpoint', () => {
    expect(normalizeImageUrl('products/1.png')).toBe('http://localhost:8080/uploads/products/1.png');
    expect(normalizeImageUrl('/products/1.png')).toBe('http://localhost:8080/uploads/products/1.png');
  });

  it('reads image URLs from alternate product image fields', () => {
    expect(getMainProductImage({ imageUrls: ['products/7/main.jpg'] })).toBe(
      'http://localhost:8080/uploads/products/7/main.jpg'
    );
    expect(getMainProductImage({ images: [{ imageUrl: '/uploads/products/8/main.jpg' }] })).toBe(
      'http://localhost:8080/uploads/products/8/main.jpg'
    );
  });

  it('includes additionalImages and other real product image fields in the resolved list', () => {
    const product = {
      thumbnailUrl: 'products/1/main.jpg',
      additionalImages: ['products/2/main.jpg', { imageUrl: 'products/3/main.jpg' }],
      imageUrls: ['products/4/main.jpg'],
      images: [{ url: 'products/5/main.jpg' }],
    };

    expect(getMainProductImage(product)).toBe('http://localhost:8080/uploads/products/1/main.jpg');
    expect(getAllProductImages(product)).toEqual([
      'http://localhost:8080/uploads/products/1/main.jpg',
      'http://localhost:8080/uploads/products/2/main.jpg',
      'http://localhost:8080/uploads/products/3/main.jpg',
      'http://localhost:8080/uploads/products/4/main.jpg',
      'http://localhost:8080/uploads/products/5/main.jpg',
    ]);
  });
});