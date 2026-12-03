-- Add promotion_price column to cart_items table
-- This migration adds support for storing promotional prices at the time of adding to cart

-- Add promotion_price column to cart_items table
ALTER TABLE cart_items
ADD COLUMN IF NOT EXISTS promotion_price NUMERIC(10, 2);

-- Add constraint to ensure promotion_price is non-negative if set
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'chk_promotion_price_non_negative'
    ) THEN
        ALTER TABLE cart_items ADD CONSTRAINT chk_promotion_price_non_negative CHECK (promotion_price IS NULL OR promotion_price >= 0);
    END IF;
END $$;
