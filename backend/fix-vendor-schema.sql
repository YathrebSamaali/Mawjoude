-- Fix existing vendor table schema to support new registration fields
-- Run this directly on PostgreSQL to update existing database

-- Drop the NOT NULL constraint from is_verified column
ALTER TABLE vendors ALTER COLUMN is_verified DROP NOT NULL;

-- Add personal information fields if they don't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'first_name') THEN
        ALTER TABLE vendors ADD COLUMN first_name VARCHAR(100);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'last_name') THEN
        ALTER TABLE vendors ADD COLUMN last_name VARCHAR(100);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'profile_photo_url') THEN
        ALTER TABLE vendors ADD COLUMN profile_photo_url TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'main_category') THEN
        ALTER TABLE vendors ADD COLUMN main_category VARCHAR(100);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'store_address') THEN
        ALTER TABLE vendors ADD COLUMN store_address TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'store_city') THEN
        ALTER TABLE vendors ADD COLUMN store_city VARCHAR(100);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'store_phone') THEN
        ALTER TABLE vendors ADD COLUMN store_phone VARCHAR(20);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'status') THEN
        ALTER TABLE vendors ADD COLUMN status VARCHAR(20) DEFAULT 'PENDING';
    END IF;
END $$;

-- Create index on status if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_vendors_status ON vendors(status);

-- Update existing records to set status based on is_verified
UPDATE vendors SET status = CASE 
    WHEN is_verified = true THEN 'APPROVED'
    ELSE 'PENDING'
END WHERE status IS NULL OR status = '';

-- Set is_verified to null for all records since we now use status
UPDATE vendors SET is_verified = NULL WHERE is_verified IS NOT NULL;