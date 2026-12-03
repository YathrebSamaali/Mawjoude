-- Standardize User entity name fields to match Admin and Vendor entities
-- This migration adds firstName and lastName columns to the users table
-- and migrates existing data from the single name field

-- Add firstName and lastName columns
ALTER TABLE users ADD COLUMN IF NOT EXISTS first_name VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_name VARCHAR(100);

-- Migrate existing name data to firstName and lastName
-- Split name by space: first word becomes firstName, rest becomes lastName
UPDATE users 
SET first_name = CASE 
    WHEN name IS NOT NULL AND name != '' THEN 
        SUBSTRING(name, 1, CASE 
            WHEN POSITION(' ' IN name) > 0 THEN POSITION(' ' IN name) - 1
            ELSE LENGTH(name)
        END)
    ELSE NULL
END,
last_name = CASE 
    WHEN name IS NOT NULL AND name != '' AND POSITION(' ' IN name) > 0 THEN 
        SUBSTRING(name, POSITION(' ' IN name) + 1)
    ELSE NULL
END
WHERE first_name IS NULL OR last_name IS NULL;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_first_name ON users(first_name);
CREATE INDEX IF NOT EXISTS idx_users_last_name ON users(last_name);

-- Note: The old 'name' column will be kept for backward compatibility
-- It can be dropped in a future migration after confirming all code uses firstName/lastName
