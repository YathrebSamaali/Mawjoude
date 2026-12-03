-- Add badge_color column to products table
-- This migration is defensive: some local databases can be partially initialized or have a stale history,
-- which leaves the products table absent even though later scripts still expect it.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name = 'products'
    ) THEN
        CREATE TABLE products (
            id BIGSERIAL PRIMARY KEY,
            name TEXT NOT NULL,
            brand TEXT,
            price DECIMAL(10, 2) NOT NULL DEFAULT 0,
            description TEXT,
            category TEXT,
            category_id BIGINT,
            slug TEXT,
            sku TEXT,
            short_description TEXT,
            detailed_description TEXT,
            badge VARCHAR(50),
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
    END IF;
END $$;

ALTER TABLE products ADD COLUMN IF NOT EXISTS badge VARCHAR(50);
ALTER TABLE products ADD COLUMN IF NOT EXISTS badge_color VARCHAR(100);

-- Update existing badges with their corresponding colors (only if badge_color is null)
UPDATE products SET badge_color = 'from-green-500 to-green-600' WHERE badge = 'Nouveau' AND badge_color IS NULL;
UPDATE products SET badge_color = 'from-orange-500 to-orange-600' WHERE badge = 'Populaire' AND badge_color IS NULL;
UPDATE products SET badge_color = 'from-blue-500 to-blue-600' WHERE badge = 'Meilleure vente' AND badge_color IS NULL;
UPDATE products SET badge_color = 'from-purple-500 to-purple-600' WHERE badge = 'Exclusivité' AND badge_color IS NULL;
UPDATE products SET badge_color = 'from-yellow-500 to-yellow-600' WHERE badge = 'Nouvelle collection' AND badge_color IS NULL;
UPDATE products SET badge_color = 'from-red-500 to-red-600' WHERE (badge LIKE '%Promotion%' OR badge LIKE '%Remise%' OR badge LIKE '%-%') AND badge_color IS NULL;
