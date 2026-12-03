-- Remove promotion_price and discount_percentage columns from products table
-- These are now calculated dynamically by PriceCalculationService based on Offers

ALTER TABLE products DROP COLUMN IF EXISTS promotion_price;
ALTER TABLE products DROP COLUMN IF EXISTS discount_percentage;
