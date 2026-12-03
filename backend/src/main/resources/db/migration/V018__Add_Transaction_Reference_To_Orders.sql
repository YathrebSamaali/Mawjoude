-- Add transaction_reference column to orders table for multi-vendor order tracking
-- This allows linking multiple orders created from a single checkout transaction

ALTER TABLE orders
ADD COLUMN IF NOT EXISTS transaction_reference VARCHAR(100);

-- Add unique constraint separately (PostgreSQL doesn't support IF NOT EXISTS for constraints)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'orders_transaction_reference_key'
    ) THEN
        ALTER TABLE orders ADD CONSTRAINT orders_transaction_reference_key UNIQUE (transaction_reference);
    END IF;
END $$;

-- Create index on transaction_reference for faster lookups
CREATE INDEX IF NOT EXISTS idx_orders_transaction_reference ON orders(transaction_reference);

-- Add comment to document the purpose
COMMENT ON COLUMN orders.transaction_reference IS 'Unique reference to link multiple orders from the same checkout transaction (multi-vendor orders)';
