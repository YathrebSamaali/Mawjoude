-- Add shop management fields to vendors table
ALTER TABLE vendors
ADD COLUMN IF NOT EXISTS cover_image_url TEXT;

ALTER TABLE vendors
ADD COLUMN IF NOT EXISTS delivery_enabled BOOLEAN DEFAULT TRUE;

ALTER TABLE vendors
ADD COLUMN IF NOT EXISTS delivery_fee DECIMAL(10, 2) DEFAULT 0.00;

ALTER TABLE vendors
ADD COLUMN IF NOT EXISTS free_delivery_threshold DECIMAL(10, 2) DEFAULT 0.00;

ALTER TABLE vendors
ADD COLUMN IF NOT EXISTS delivery_zones TEXT;

ALTER TABLE vendors
ADD COLUMN IF NOT EXISTS opening_hours TEXT;
