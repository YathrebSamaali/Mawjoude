ALTER TABLE products
    ADD COLUMN IF NOT EXISTS name_ar TEXT,
    ADD COLUMN IF NOT EXISTS description_ar TEXT,
    ADD COLUMN IF NOT EXISTS tags TEXT[] NOT NULL DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS color TEXT,
    ADD COLUMN IF NOT EXISTS size TEXT,
    ADD COLUMN IF NOT EXISTS material TEXT;

UPDATE products
SET category = 'Mode'
WHERE category ~* '^Mode[[:space:]]+[0-9]+$';

INSERT INTO categories (name, slug, description, is_active, created_at, updated_at)
VALUES
    ('Beauté', 'beaute', 'Soins, beauté et bien-être.', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Jardin', 'jardin', 'Jardinage et culture urbaine.', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (name) DO UPDATE
SET description = EXCLUDED.description,
    is_active = TRUE;

INSERT INTO categories (name, slug, description, is_active, created_at, updated_at)
SELECT DISTINCT BTRIM(p.category),
    'seed-' || MD5(BTRIM(p.category)),
       'Catégorie du catalogue Mawjoude.',
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM products p
WHERE NULLIF(BTRIM(p.category), '') IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM categories c WHERE LOWER(c.name) = LOWER(BTRIM(p.category))
  )
ON CONFLICT (name) DO NOTHING;

INSERT INTO products (
    name, brand, price, description, category, slug, sku,
    short_description, detailed_description, stock, reserved_stock,
    min_stock, max_stock, rating_avg, rating_count, popularity_score,
    is_available, vendor_id, created_at, updated_at, name_ar,
    description_ar, tags, color, size, material
)
SELECT
    CASE WHEN seed.product_no <= 100
         THEN 'Soin botanique ' || LPAD(seed.product_no::TEXT, 3, '0')
         WHEN seed.product_no <= 150
         THEN 'Accessoire jardin ' || LPAD(seed.product_no::TEXT, 3, '0')
         WHEN seed.product_no <= 200
         THEN 'Jardin urbain ' || LPAD(seed.product_no::TEXT, 3, '0')
    END,
    (ARRAY[
        'Atlas Botanique', 'Néroli Maison', 'Argan du Sud', 'Rituel Medina',
        'Terre Vivante', 'Jardin Atlas', 'Casa Verde', 'Oasis Nature',
        'Mawjoude Essentiel', 'Zellige Studio', 'Safi Botanics', 'Rif Organics',
        'Fleur de Fès', 'Dar Jardin', 'Nour Care', 'Medina Roots',
        'Kenz Nature', 'Source Atlas', 'Lina Botanics', 'Amande & Olive',
        'Souss Garden', 'Riad Verde', 'Toubkal Care', 'Marrakech Bloom',
        'Pure Kasbah', 'Oued Living', 'Beldi Botanique', 'Terra Medina',
        'Jasmin du Rif', 'Oasis Atelier'
    ])[((seed.product_no - 1) % 30) + 1],
    ROUND((19.90 + (seed.product_no % 45) * 2.15)::NUMERIC, 2),
    CASE WHEN seed.product_no <= 100 THEN
        'Formulé au Maroc avec des ingrédients soigneusement sélectionnés. '
        || 'Une texture agréable et une routine simple pour un usage quotidien.'
         WHEN seed.product_no <= 150 THEN
        NULL
         ELSE NULL
    END,
    CASE WHEN seed.product_no <= 100 THEN 'Beauté' ELSE 'Jardin' END,
    'mawjoude-seed-product-' || LPAD(seed.product_no::TEXT, 3, '0'),
    'MAW-SEED-2026-' || LPAD(seed.product_no::TEXT, 3, '0'),
    CASE WHEN seed.product_no <= 100 THEN
        'Soin quotidien aux extraits végétaux.'
         WHEN seed.product_no <= 150 THEN
        'Un accessoire de jardin simple et durable.'
         WHEN seed.product_no <= 200 THEN
        'Pour cultiver facilement à la maison.'
         ELSE NULL
    END,
    CASE WHEN seed.product_no <= 100 THEN
        'Pensé pour une routine régulière, ce soin associe des extraits végétaux '
        || 'à une formule douce. Sa texture légère s’applique facilement et '
        || 'convient à un usage quotidien. Fabriqué et sélectionné au Maroc.'
         ELSE NULL
    END,
    30 + seed.product_no % 80,
    0,
    2,
    120,
    NULL,
    0,
    0,
    TRUE,
    (SELECT v.id FROM vendors v ORDER BY v.id LIMIT 1),
    CURRENT_TIMESTAMP - (seed.product_no % 365) * INTERVAL '1 day',
    CURRENT_TIMESTAMP,
    CASE WHEN seed.product_no <= 100 THEN
        'عناية نباتية يومية ' || LPAD(seed.product_no::TEXT, 3, '0')
         ELSE NULL
    END,
    CASE WHEN seed.product_no <= 100 THEN
        'تركيبة لطيفة بمكونات نباتية مختارة بعناية، مناسبة للاستعمال اليومي '
        || 'وتساعد على إضافة عناية بسيطة ومريحة إلى روتينك.'
         ELSE NULL
    END,
        CASE WHEN seed.product_no <= 100 THEN ARRAY['soin', 'végétal', 'routine', 'beaute']
            WHEN seed.product_no <= 150 THEN ARRAY['accessoire', 'jardin', 'culture']
         ELSE ARRAY['jardin', 'culture', 'maison', 'plantes']
    END,
    (ARRAY['vert', 'blanc', 'ocre', 'naturel'])[((seed.product_no - 1) % 4) + 1],
    CASE WHEN seed.product_no % 3 = 0 THEN 'M' ELSE 'Unique' END,
    CASE WHEN seed.product_no <= 150 THEN 'verre et plantes' ELSE 'fibre naturelle' END
FROM generate_series(1, 200) AS seed(product_no)
ON CONFLICT (sku) DO NOTHING;

UPDATE products p
SET category_id = c.id
FROM categories c
WHERE LOWER(BTRIM(p.category)) = LOWER(BTRIM(c.name));

UPDATE products p
SET tags = ARRAY(
    SELECT DISTINCT tag
    FROM unnest(
        ARRAY[
            NULLIF(LOWER(BTRIM(p.category)), ''),
            NULLIF(LOWER(BTRIM(p.brand)), '')
        ] || REGEXP_SPLIT_TO_ARRAY(LOWER(COALESCE(p.name, '')), '[^[:alnum:]]+')
    ) AS product_tag(tag)
    WHERE tag IS NOT NULL AND tag <> ''
    ORDER BY tag
)
WHERE COALESCE(CARDINALITY(p.tags), 0) = 0;

WITH existing_products AS (
    SELECT p.id, ROW_NUMBER() OVER (ORDER BY p.id) AS row_no
    FROM products p
    WHERE p.sku NOT LIKE 'MAW-SEED-2026-%'
)
UPDATE products p
SET detailed_description = COALESCE(
        NULLIF(BTRIM(p.detailed_description), ''),
        NULLIF(BTRIM(p.description), ''),
        NULLIF(BTRIM(p.short_description), ''),
        p.name || ' : sélectionné pour sa qualité, sa fiabilité et son usage quotidien.'
    )
FROM existing_products e
WHERE p.id = e.id AND e.row_no <= 400;

WITH existing_products AS (
    SELECT p.id, ROW_NUMBER() OVER (ORDER BY p.id) AS row_no
    FROM products p
    WHERE p.sku NOT LIKE 'MAW-SEED-2026-%'
)
UPDATE products p
SET short_description = COALESCE(
        NULLIF(BTRIM(p.short_description), ''),
        NULLIF(BTRIM(p.description), ''),
        p.name || ' sélectionné pour un usage quotidien.'
    )
FROM existing_products e
WHERE p.id = e.id AND e.row_no <= 550;

WITH existing_products AS (
    SELECT p.id, p.name,
           ROW_NUMBER() OVER (ORDER BY p.id) AS row_no
    FROM products p
    WHERE p.sku NOT LIKE 'MAW-SEED-2026-%'
)
UPDATE products p
SET name_ar = 'منتج مميز - ' || e.name,
    description_ar = 'منتج عملي مختار بعناية، يجمع بين الجودة وسهولة الاستخدام اليومي.'
FROM existing_products e
WHERE p.id = e.id AND e.row_no <= 100;

UPDATE products p
SET brand = brands.brand_name
FROM (
    SELECT id,
           (ARRAY[
               'Atlas Botanique', 'Néroli Maison', 'Argan du Sud', 'Rituel Medina',
               'Terre Vivante', 'Jardin Atlas', 'Casa Verde', 'Oasis Nature',
               'Mawjoude Essentiel', 'Zellige Studio', 'Safi Botanics', 'Rif Organics',
               'Fleur de Fès', 'Dar Jardin', 'Nour Care', 'Medina Roots',
               'Kenz Nature', 'Source Atlas', 'Lina Botanics', 'Amande & Olive',
               'Souss Garden', 'Riad Verde', 'Toubkal Care', 'Marrakech Bloom',
               'Pure Kasbah', 'Oued Living', 'Beldi Botanique', 'Terra Medina',
               'Jasmin du Rif', 'Oasis Atelier'
           ])[((ROW_NUMBER() OVER (ORDER BY id) - 1) % 30) + 1] AS brand_name
    FROM products
    WHERE sku LIKE 'MAW-SEED-2026-%'
) brands
WHERE p.id = brands.id;

CREATE INDEX IF NOT EXISTS idx_products_tags_gin ON products USING GIN(tags);
