-- Migration: Rename discount_price to promotion_price and add discount_percentage column
-- This migration updates the products table schema to use promotion_price terminology
-- and adds the discount_percentage calculated field

-- Step 1: Add the new promotion_price column if it doesn't exist
ALTER TABLE products ADD COLUMN IF NOT EXISTS promotion_price NUMERIC(10, 2);

-- Step 2: Add the new discount_percentage column if it doesn't exist
ALTER TABLE products ADD COLUMN IF NOT EXISTS discount_percentage INTEGER;

-- Step 3: Copy data from old discount_price column to new promotion_price column if old column exists
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_name='products' AND column_name='discount_price') THEN
    UPDATE products SET promotion_price = discount_price WHERE discount_price IS NOT NULL;
  END IF;
END $$;

-- Step 4: Drop the old discount_price column if it exists
ALTER TABLE products DROP COLUMN IF EXISTS discount_price;
