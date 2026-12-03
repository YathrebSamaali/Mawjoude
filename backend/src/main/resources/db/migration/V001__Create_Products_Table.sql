-- Create the base products table before later product-related migrations run.
-- This table is also expected by the JPA Product entity and by the marketplace data seed scripts.

CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    brand TEXT,
    price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    category TEXT,
    category_id BIGINT,
    slug TEXT NOT NULL UNIQUE,
    sku TEXT NOT NULL UNIQUE,
    short_description TEXT,
    detailed_description TEXT,
    badge VARCHAR(50),
    badge_color VARCHAR(100),
    stock INTEGER NOT NULL DEFAULT 0,
    reserved_stock INTEGER NOT NULL DEFAULT 0,
    min_stock INTEGER DEFAULT 5,
    max_stock INTEGER DEFAULT 100,
    thumbnail_url TEXT,
    rating_avg REAL,
    rating_count INTEGER,
    popularity_score REAL,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    vendor_id BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL
);

CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_stock ON products(stock);
CREATE INDEX IF NOT EXISTS idx_products_is_available ON products(is_available);
CREATE INDEX IF NOT EXISTS idx_products_vendor_id ON products(vendor_id);
