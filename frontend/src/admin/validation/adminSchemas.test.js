// src/admin/validation/adminSchemas.test.js
import { describe, it, expect } from 'vitest';
import { 
  productSchema, 
  categorySchema, 
  customerSchema, 
  orderSchema,
  promotionSchema,
  couponSchema,
  reviewSchema,
  inventorySchema
} from './adminSchemas';

describe('adminSchemas', () => {
  describe('productSchema', () => {
    it('should validate valid product data', () => {
      const validProduct = {
        name: 'Test Product',
        description: 'A test product description',
        price: 99.99,
        stock: 10,
        categoryId: 1,
        active: true
      };
      
      const result = productSchema.safeParse(validProduct);
      expect(result.success).toBe(true);
    });

    it('should reject product with name too short', () => {
      const invalidProduct = {
        name: 'A',
        description: 'Description',
        price: 99.99,
        stock: 10,
        categoryId: 1
      };
      
      const result = productSchema.safeParse(invalidProduct);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0].message).toContain('au moins 2 caractères');
      }
    });

    it('should reject product with negative price', () => {
      const invalidProduct = {
        name: 'Test Product',
        description: 'Description',
        price: -10,
        stock: 10,
        categoryId: 1
      };
      
      const result = productSchema.safeParse(invalidProduct);
      expect(result.success).toBe(false);
    });

    it('should reject product with negative stock', () => {
      const invalidProduct = {
        name: 'Test Product',
        description: 'Description',
        price: 99.99,
        stock: -5,
        categoryId: 1
      };
      
      const result = productSchema.safeParse(invalidProduct);
      expect(result.success).toBe(false);
    });
  });

  describe('categorySchema', () => {
    it('should validate valid category data', () => {
      const validCategory = {
        name: 'Electronics',
        description: 'Electronic products',
        active: true
      };
      
      const result = categorySchema.safeParse(validCategory);
      expect(result.success).toBe(true);
    });

    it('should reject category with name too short', () => {
      const invalidCategory = {
        name: 'A',
        description: 'Description'
      };
      
      const result = categorySchema.safeParse(invalidCategory);
      expect(result.success).toBe(false);
    });
  });

  describe('customerSchema', () => {
    it('should validate valid customer data', () => {
      const validCustomer = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: '+33 6 12 34 56 78',
        active: true
      };
      
      const result = customerSchema.safeParse(validCustomer);
      expect(result.success).toBe(true);
    });

    it('should reject customer with invalid email', () => {
      const invalidCustomer = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'invalid-email',
        active: true
      };
      
      const result = customerSchema.safeParse(invalidCustomer);
      expect(result.success).toBe(false);
    });

    it('should reject customer with invalid phone', () => {
      const invalidCustomer = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: 'abc'
      };
      
      const result = customerSchema.safeParse(invalidCustomer);
      expect(result.success).toBe(false);
    });
  });

  describe('orderSchema', () => {
    it('should validate valid order data', () => {
      const validOrder = {
        customerId: 1,
        status: 'pending',
        paymentMethod: 'credit_card',
        paymentStatus: 'pending',
        shippingAddress: {
          street: '123 Main St',
          city: 'Paris',
          postalCode: '75001',
          country: 'France'
        }
      };
      
      const result = orderSchema.safeParse(validOrder);
      expect(result.success).toBe(true);
    });

    it('should reject order with invalid status', () => {
      const invalidOrder = {
        customerId: 1,
        status: 'invalid_status',
        paymentMethod: 'credit_card',
        paymentStatus: 'pending',
        shippingAddress: {
          street: '123 Main St',
          city: 'Paris',
          postalCode: '75001',
          country: 'France'
        }
      };
      
      const result = orderSchema.safeParse(invalidOrder);
      expect(result.success).toBe(false);
    });
  });

  describe('promotionSchema', () => {
    it('should validate valid promotion with percentage discount', () => {
      const validPromotion = {
        productId: 1,
        discountPercent: 20,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        active: true
      };
      
      const result = promotionSchema.safeParse(validPromotion);
      expect(result.success).toBe(true);
    });

    it('should validate valid promotion with fixed amount discount', () => {
      const validPromotion = {
        productId: 1,
        discountAmount: 10,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        active: true
      };
      
      const result = promotionSchema.safeParse(validPromotion);
      expect(result.success).toBe(true);
    });

    it('should reject promotion without any discount type', () => {
      const invalidPromotion = {
        productId: 1,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        active: true
      };
      
      const result = promotionSchema.safeParse(invalidPromotion);
      expect(result.success).toBe(false);
    });

    it('should reject promotion with percentage > 100', () => {
      const invalidPromotion = {
        productId: 1,
        discountPercent: 150,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        active: true
      };
      
      const result = promotionSchema.safeParse(invalidPromotion);
      expect(result.success).toBe(false);
    });
  });

  describe('couponSchema', () => {
    it('should validate valid coupon with percentage type', () => {
      const validCoupon = {
        code: 'SAVE20',
        type: 'percentage',
        value: 20,
        minOrder: 50,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        active: true
      };
      
      const result = couponSchema.safeParse(validCoupon);
      expect(result.success).toBe(true);
    });

    it('should validate valid coupon with fixed type', () => {
      const validCoupon = {
        code: 'SAVE10',
        type: 'fixed',
        value: 10,
        minOrder: 0,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        active: true
      };
      
      const result = couponSchema.safeParse(validCoupon);
      expect(result.success).toBe(true);
    });

    it('should reject coupon with code too short', () => {
      const invalidCoupon = {
        code: 'AB',
        type: 'percentage',
        value: 20,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        active: true
      };
      
      const result = couponSchema.safeParse(invalidCoupon);
      expect(result.success).toBe(false);
    });

    it('should reject percentage coupon with value > 100', () => {
      const invalidCoupon = {
        code: 'SAVE150',
        type: 'percentage',
        value: 150,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        active: true
      };
      
      const result = couponSchema.safeParse(invalidCoupon);
      expect(result.success).toBe(false);
    });
  });

  describe('reviewSchema', () => {
    it('should validate valid review data', () => {
      const validReview = {
        productId: 1,
        userId: 1,
        rating: 5,
        comment: 'Great product!',
        approved: true
      };
      
      const result = reviewSchema.safeParse(validReview);
      expect(result.success).toBe(true);
    });

    it('should reject review with rating out of range', () => {
      const invalidReview = {
        productId: 1,
        userId: 1,
        rating: 6,
        comment: 'Great product!'
      };
      
      const result = reviewSchema.safeParse(invalidReview);
      expect(result.success).toBe(false);
    });

    it('should reject review with comment too short', () => {
      const invalidReview = {
        productId: 1,
        userId: 1,
        rating: 5,
        comment: 'Short'
      };
      
      const result = reviewSchema.safeParse(invalidReview);
      expect(result.success).toBe(false);
    });
  });

  describe('inventorySchema', () => {
    it('should validate valid inventory data', () => {
      const validInventory = {
        productId: 1,
        quantity: 50,
        minStock: 5,
        maxStock: 100,
        location: 'Warehouse A'
      };
      
      const result = inventorySchema.safeParse(validInventory);
      expect(result.success).toBe(true);
    });

    it('should reject inventory with maxStock <= minStock', () => {
      const invalidInventory = {
        productId: 1,
        quantity: 50,
        minStock: 100,
        maxStock: 50,
        location: 'Warehouse A'
      };
      
      const result = inventorySchema.safeParse(invalidInventory);
      expect(result.success).toBe(false);
    });

    it('should reject inventory with negative quantity', () => {
      const invalidInventory = {
        productId: 1,
        quantity: -10,
        minStock: 5,
        maxStock: 100
      };
      
      const result = inventorySchema.safeParse(invalidInventory);
      expect(result.success).toBe(false);
    });
  });
});
