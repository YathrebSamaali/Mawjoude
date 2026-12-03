-- Add stock reservation system to prevent overselling
-- This migration adds reserved_stock tracking to products and reservation expiration to cart items

-- Add reserved_stock column to products table
ALTER TABLE products
ADD COLUMN IF NOT EXISTS reserved_stock INTEGER NOT NULL DEFAULT 0;

-- Add reservation_expires_at column to cart_items table
ALTER TABLE cart_items
ADD COLUMN IF NOT EXISTS reservation_expires_at TIMESTAMP;

-- Create index on reservation_expires_at for efficient cleanup of expired reservations
CREATE INDEX IF NOT EXISTS idx_cart_items_reservation_expires ON cart_items(reservation_expires_at);

-- Add constraint to ensure reserved_stock never exceeds actual stock
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'chk_reserved_stock_not_negative'
    ) THEN
        ALTER TABLE products ADD CONSTRAINT chk_reserved_stock_not_negative CHECK (reserved_stock >= 0);
    END IF;
END $$;

-- Add constraint to ensure stock is always >= reserved_stock
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'chk_stock_sufficient_for_reservation'
    ) THEN
        ALTER TABLE products ADD CONSTRAINT chk_stock_sufficient_for_reservation CHECK (stock >= reserved_stock);
    END IF;
END $$;
