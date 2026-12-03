-- Fix Product table columns that are incorrectly stored as bytea instead of text
-- This fixes the "la fonction lower(bytea) n'existe pas" error
-- The lower() function in PostgreSQL doesn't work on bytea (binary) columns

-- Convert brand column from bytea to text
ALTER TABLE products ALTER COLUMN brand TYPE TEXT USING brand::TEXT;

-- Convert name column from bytea to text (if needed)
ALTER TABLE products ALTER COLUMN name TYPE TEXT USING name::TEXT;

-- Convert description column from bytea to text (if needed)
ALTER TABLE products ALTER COLUMN description TYPE TEXT USING description::TEXT;

-- Convert category column from bytea to text (if needed)
ALTER TABLE products ALTER COLUMN category TYPE TEXT USING category::TEXT;

-- Convert short_description column from bytea to text (if needed)
ALTER TABLE products ALTER COLUMN short_description TYPE TEXT USING short_description::TEXT;

-- Convert detailed_description column from bytea to text (if needed)
ALTER TABLE products ALTER COLUMN detailed_description TYPE TEXT USING detailed_description::TEXT;

-- Convert slug column from bytea to text (if needed)
ALTER TABLE products ALTER COLUMN slug TYPE TEXT USING slug::TEXT;

-- Convert sku column from bytea to text (if needed)
ALTER TABLE products ALTER COLUMN sku TYPE TEXT USING sku::TEXT;

-- Convert thumbnail_url column from bytea to text (if needed)
ALTER TABLE products ALTER COLUMN thumbnail_url TYPE TEXT USING thumbnail_url::TEXT;

-- Convert badge column from bytea to text (if needed)
ALTER TABLE products ALTER COLUMN badge TYPE TEXT USING badge::TEXT;

-- Convert badge_color column from bytea to text (if needed)
ALTER TABLE products ALTER COLUMN badge_color TYPE TEXT USING badge_color::TEXT;
