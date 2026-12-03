-- Add detailed_description column to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS detailed_description TEXT;