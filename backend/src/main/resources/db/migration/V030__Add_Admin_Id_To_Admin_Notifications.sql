-- Add admin_id column to admin_notifications table
-- This migration adds admin isolation to admin notifications

-- Step 1: Add admin_id column as nullable first
ALTER TABLE admin_notifications 
ADD COLUMN IF NOT EXISTS admin_id BIGINT;

-- Step 2: Add foreign key constraint
ALTER TABLE admin_notifications 
ADD CONSTRAINT fk_admin_notifications_admin 
FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE;

-- Step 3: Create index on admin_id for performance
CREATE INDEX IF NOT EXISTS idx_admin_notifications_admin_id 
ON admin_notifications(admin_id);

-- Step 4: Create composite index on admin_id and read for performance
CREATE INDEX IF NOT EXISTS idx_admin_notifications_admin_read 
ON admin_notifications(admin_id, read);

-- Note: Existing notifications without admin_id will remain NULL.
-- New notifications will require admin_id (NOT NULL constraint enforced by JPA).
-- To migrate existing data, you may need to assign them to a default admin.
