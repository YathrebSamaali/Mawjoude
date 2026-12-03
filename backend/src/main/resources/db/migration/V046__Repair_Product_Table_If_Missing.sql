-- Repair migration for partially initialized local databases.
-- Some environments can reach a state where Flyway history is ahead of the schema,
-- but the `products` table has not been created yet. This ensures later migrations can proceed.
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
    END IF;
END $$;

ALTER TABLE products ADD COLUMN IF NOT EXISTS badge VARCHAR(50);
ALTER TABLE products ADD COLUMN IF NOT EXISTS badge_color VARCHAR(100);
ALTER TABLE products ADD COLUMN IF NOT EXISTS short_description TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS detailed_description TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS vendor_id BIGINT;
