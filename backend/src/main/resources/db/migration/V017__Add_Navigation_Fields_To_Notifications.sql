-- Add navigation/redirection fields to notifications tables
-- This enables notifications to link to specific pages/entities

-- Add navigation fields to user notifications table
ALTER TABLE notifications 
ADD COLUMN IF NOT EXISTS action_type VARCHAR(100),
ADD COLUMN IF NOT EXISTS entity_type VARCHAR(50),
ADD COLUMN IF NOT EXISTS entity_id BIGINT,
ADD COLUMN IF NOT EXISTS action_url TEXT;

-- Add navigation fields to admin notifications table
ALTER TABLE admin_notifications 
ADD COLUMN IF NOT EXISTS action_type VARCHAR(100),
ADD COLUMN IF NOT EXISTS entity_type VARCHAR(50),
ADD COLUMN IF NOT EXISTS entity_id BIGINT,
ADD COLUMN IF NOT EXISTS action_url TEXT;

-- Add navigation fields to vendor notifications table
ALTER TABLE vendor_notifications 
ADD COLUMN IF NOT EXISTS action_type VARCHAR(100),
ADD COLUMN IF NOT EXISTS entity_type VARCHAR(50),
ADD COLUMN IF NOT EXISTS entity_id BIGINT,
ADD COLUMN IF NOT EXISTS action_url TEXT;

-- Create indexes for better query performance on navigation fields
CREATE INDEX IF NOT EXISTS idx_notifications_entity ON notifications(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_entity ON admin_notifications(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_vendor_notifications_entity ON vendor_notifications(entity_type, entity_id);
