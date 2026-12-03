-- Add missing columns to admins table
-- This migration adds the columns that were missing from the initial table creation

-- Add first_name column if it doesn't exist
ALTER TABLE admins ADD COLUMN IF NOT EXISTS first_name VARCHAR(100);

-- Add last_name column if it doesn't exist
ALTER TABLE admins ADD COLUMN IF NOT EXISTS last_name VARCHAR(100);

-- Add is_active column if it doesn't exist, with default true
ALTER TABLE admins ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Add last_login column if it doesn't exist
ALTER TABLE admins ADD COLUMN IF NOT EXISTS last_login TIMESTAMP;

-- Add created_at column if it doesn't exist
ALTER TABLE admins ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Add updated_at column if it doesn't exist
ALTER TABLE admins ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Ensure email is unique (PostgreSQL doesn't support IF NOT EXISTS for constraints)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'admins_email_key'
    ) THEN
        ALTER TABLE admins ADD CONSTRAINT admins_email_key UNIQUE (email);
    END IF;
END $$;

-- Create or recreate index on email for faster lookups
DROP INDEX IF EXISTS idx_admins_email;
CREATE INDEX IF NOT EXISTS idx_admins_email ON admins(email);
