-- Direct SQL fix for is_verified column constraint
-- This should be run directly in PostgreSQL

-- First, drop the NOT NULL constraint
ALTER TABLE vendors ALTER COLUMN is_verified DROP NOT NULL;

-- Set all existing is_verified values to NULL
UPDATE vendors SET is_verified = NULL WHERE is_verified IS NOT NULL;