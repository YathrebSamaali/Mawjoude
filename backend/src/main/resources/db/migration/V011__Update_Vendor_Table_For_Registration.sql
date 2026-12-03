-- Update Vendor table to support new registration fields
-- This migration adds personal information and store-specific fields

-- Drop is_verified NOT NULL constraint first
ALTER TABLE vendors ALTER COLUMN is_verified DROP NOT NULL;

-- Add personal information fields
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS first_name VARCHAR(100);
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS last_name VARCHAR(100);
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS profile_photo_url TEXT;

-- Add store-specific fields
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS main_category VARCHAR(100);
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS store_address TEXT;
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS store_city VARCHAR(100);
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS store_phone VARCHAR(20);

-- Add status column to replace is_verified
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'PENDING';

-- Create index on status for faster queries
CREATE INDEX IF NOT EXISTS idx_vendors_status ON vendors(status);

-- Update existing records to set status based on is_verified
UPDATE vendors SET status = CASE 
    WHEN is_verified = true THEN 'APPROVED'
    ELSE 'PENDING'
END WHERE status IS NULL OR status = '';

-- Update existing records to set is_verified to null (since we now use status)
UPDATE vendors SET is_verified = NULL WHERE is_verified IS NOT NULL;