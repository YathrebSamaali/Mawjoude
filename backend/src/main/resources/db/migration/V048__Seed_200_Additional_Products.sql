-- Add 200 deterministic demo products across the first 10 active vendors.
-- Existing products are never deleted; the SKU guard makes this migration safe to rerun.
WITH templates (template_number, name, category, base_price, image_id) AS (
    VALUES
        (1, 'Ordinateur Portable', 'Electronique', 499.90, '1523275335684-37898b6baf30'),
        (2, 'Ecouteurs Sans Fil', 'Electronique', 39.90, '1505740420928-5e560c06d30e'),
        (3, 'Clavier Mecanique', 'Electronique', 59.90, '1587829741301-dc798b83add3'),
        (4, 'Chargeur Rapide USB-C', 'Electronique', 19.90, '1583863788434-e58a36330cf0'),
        (5, 'Sac a Dos Urbain', 'Mode', 49.90, '1548036328-c9fa89d128fa'),
        (6, 'Baskets Confort', 'Mode', 69.90, '1542272604-787c3835535d'),
        (7, 'T-shirt en Coton', 'Mode', 24.90, '1521572163474-6864f9cf17ab'),
        (8, 'Montre Connectee', 'Electronique', 89.90, '1523275335684-37898b6baf30'),
        (9, 'Lampe de Bureau', 'Maison', 34.90, '1507473885765-e6ed057f782c'),
        (10, 'Coussin Decoratif', 'Maison', 22.90, '1618220179428-22790b461013'),
        (11, 'Gourde Isotherme', 'Sport', 18.90, '1553062407-98eeb64c6a62'),
        (12, 'Set Ustensiles Cuisine', 'Maison', 27.90, '1514228742587-6b1558fcca3d'),
        (13, 'Roman Contemporain', 'Livres', 15.90, '1512820790803-83ca734da794'),
        (14, 'Puzzle Illustratif', 'Jouets', 19.90, '1528360983277-13d401cdc186'),
        (15, 'Soin Visage Naturel', 'Beaute', 23.90, '1596461404969-9ae70f2830c1'),
        (16, 'Plante Interieur', 'Jardin', 16.90, '1511497584788-876760111969'),
        (17, 'Casque Audio Bluetooth', 'Electronique', 74.90, '1544244015-0df4b3ffc6b0'),
        (18, 'Veste Legere', 'Mode', 79.90, '1551698618-1dfe5d97d256'),
        (19, 'Tapis de Salon', 'Maison', 54.90, '1532372320572-cda25653a26d'),
        (20, 'Accessoire de Sport', 'Sport', 29.90, '1552674605-db6ffd4facb5')
), active_vendors AS (
    SELECT
        selected.id,
        selected.business_name,
        ROW_NUMBER() OVER (ORDER BY selected.id) - 1 AS vendor_offset
    FROM (
        SELECT id, business_name
        FROM vendors
        WHERE COALESCE(is_active, TRUE) = TRUE AND deleted_at IS NULL
        ORDER BY id
        LIMIT 10
    ) selected
), vendor_count AS (
    SELECT COUNT(*) AS total FROM active_vendors
), generated AS (
    SELECT
        sequence.product_number,
        template.name AS template_name,
        template.category,
        template.base_price,
        template.image_id,
        vendor.id AS vendor_id,
        vendor.business_name
    FROM generate_series(1, 200) AS sequence(product_number)
    JOIN templates template
      ON template.template_number = ((sequence.product_number - 1) % 20) + 1
    CROSS JOIN vendor_count
    JOIN active_vendors vendor
      ON vendor.vendor_offset = ((sequence.product_number - 1) % NULLIF(vendor_count.total, 0))
), inserted_products AS (
    INSERT INTO products (
        name, brand, price, description, category, slug, sku, short_description,
        stock, reserved_stock, min_stock, max_stock, thumbnail_url, rating_avg,
        rating_count, popularity_score, is_available, created_at, updated_at, vendor_id
    )
    SELECT
        format('%s %s', generated.template_name, LPAD(generated.product_number::text, 3, '0')),
        generated.business_name,
        (generated.base_price + ((generated.product_number - 1) / 20) * 1.50)::numeric(10, 2),
        format('%s de demonstration selectionne pour la boutique %s.', generated.template_name, generated.business_name),
        generated.category,
        format('mawjoude-extra-2026-%s', LPAD(generated.product_number::text, 3, '0')),
        format('MWJ-EXTRA-2026-%s', LPAD(generated.product_number::text, 3, '0')),
        format('%s propose par %s.', generated.template_name, generated.business_name),
        15 + (generated.product_number % 36),
        0,
        2,
        100,
        format('https://images.unsplash.com/photo-%s?auto=format&fit=crop&w=900&q=80', generated.image_id),
        (3.8 + (generated.product_number % 12) * 0.1)::real,
        generated.product_number % 81,
        (100 - generated.product_number % 40)::real,
        TRUE,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP,
        generated.vendor_id
    FROM generated
    WHERE NOT EXISTS (
        SELECT 1
        FROM products existing
        WHERE existing.sku = format('MWJ-EXTRA-2026-%s', LPAD(generated.product_number::text, 3, '0'))
    )
    RETURNING id, thumbnail_url
)
INSERT INTO product_image_urls (product_id, image_url)
SELECT id, thumbnail_url
FROM inserted_products;