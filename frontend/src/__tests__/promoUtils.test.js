import { describe, it, expect } from 'vitest';
import { calculateCouponDiscount, validateCouponCode } from '../shared/utils/promoUtils';

describe('coupon utilities', () => {
  it('applies a percentage coupon to the subtotal when the minimum order is met', () => {
    const result = validateCouponCode('WELCOME10', 120);

    expect(result.valid).toBe(true);
    expect(result.discountAmount).toBe(12);
    expect(result.totalAfterDiscount).toBe(108);
  });

  it('rejects a coupon that does not meet the minimum order threshold', () => {
    const result = validateCouponCode('WELCOME10', 15);

    expect(result.valid).toBe(false);
    expect(result.error).toContain('minimum');
  });

  it('computes fixed discounts for fixed-value coupons', () => {
    const result = calculateCouponDiscount({ code: 'SAVE5', type: 'fixed', value: 5 }, 80);

    expect(result.discountAmount).toBe(5);
    expect(result.totalAfterDiscount).toBe(75);
  });
});
