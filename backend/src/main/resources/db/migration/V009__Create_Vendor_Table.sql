-- Create Vendor table for marketplace functionality
-- This table stores vendor/seller information for the marketplace

CREATE TABLE IF NOT EXISTS vendors (
    id BIGSERIAL PRIMARY KEY,
    -- Personal information
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    contact_name VARCHAR(100),
    phone_number VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    zip_code VARCHAR(20),
    country VARCHAR(100),
    profile_photo_url TEXT,
    -- Store information
    business_name VARCHAR(255) NOT NULL,
    description TEXT,
    logo_url TEXT,
    main_category VARCHAR(100),
    store_address TEXT,
    store_city VARCHAR(100),
    store_phone VARCHAR(20),
    website_url TEXT,
    tax_id VARCHAR(50),
    -- Business metrics
    commission_rate DECIMAL(5, 2) DEFAULT 0.00,
    total_revenue DECIMAL(15, 2) DEFAULT 0.00,
    total_sales INTEGER DEFAULT 0,
    -- Status and timestamps
    is_active BOOLEAN DEFAULT true,
    status VARCHAR(20) DEFAULT 'PENDING',
    verification_date TIMESTAMP,
    rejection_reason TEXT,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_vendors_email ON vendors(email);
CREATE INDEX IF NOT EXISTS idx_vendors_is_active ON vendors(is_active);
CREATE INDEX IF NOT EXISTS idx_vendors_status ON vendors(status);
CREATE INDEX IF NOT EXISTS idx_vendors_deleted_at ON vendors(deleted_at);
);

-- Add vendor_id column to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS vendor_id BIGINT;

-- Add foreign key constraint
ALTER TABLE products 
ADD CONSTRAINT fk_products_vendor 
FOREIGN KEY (vendor_id) REFERENCES vendors(id) 
ON DELETE SET NULL;

-- Create index on vendor_id for faster queries
CREATE INDEX IF NOT EXISTS idx_products_vendor_id ON products(vendor_id);
