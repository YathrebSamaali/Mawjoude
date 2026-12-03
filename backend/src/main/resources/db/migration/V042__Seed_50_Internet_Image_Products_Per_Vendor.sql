-- Add 50 products with public Internet images for every existing vendor.
-- This migration does not create vendors, users, or administrators.
-- Product SKUs are deterministic so the seed is safe to apply once per database.

WITH vendor_products AS (
    SELECT
        v.id AS vendor_id,
        gs.number,
        v.business_name,
        format('%s Produit %s', v.business_name, gs.number) AS product_name,
        format('vendor-%s-product-%s', v.id, gs.number) AS product_slug,
        format('V%s-P%s', v.id, lpad(gs.number::text, 2, '0')) AS product_sku,
        format(
            'https://images.unsplash.com/photo-%s?auto=format&fit=crop&w=900&q=80',
            (ARRAY[
                '1523275335684-37898b6baf30', '1511707171634-5f897ff02aa9',
                '1544244015-0df4b3ffc6b0', '1505740420928-5e560c06d30e',
                '1583863788434-e58a36330cf0', '1587829741301-dc798b83add3',
                '1507473885765-e6ed057f782c', '1532372320572-cda25653a26d',
                '1618220179428-22790b461013', '1602810318383-e386cc2a3ccf',
                '1496747611176-843222e1e57c', '1548036328-c9fa89d128fa',
                '1521572163474-6864f9cf17ab', '1542272604-787c3835535d',
                '1551698618-1dfe5d97d256', '1553062407-98eeb64c6a62',
                '1594784051627-7c4c6a2b6f5b', '1606503153255-59d8b8b3b3d3',
                '1532094349884-543bc11b234d', '1559454403-b8fb88521f11',
                '1544947950-fa07a98d237f', '1517842645767-c639042777db',
                '1544787219-7f47ccb76574', '1506784983877-45594efa4cbe',
                '1587049352846-4a222e784d38', '1474979266404-7eaacbcd87c5',
                '1543163521-1bf539c55dd2', '1555041469-a586c61ea9bc',
                '1590874103328-eac38a683ce7', '1610701596007-11502861dcfa',
                '1603006905003-be475563bc59', '1514228742587-6b1558fcca3d',
                '1611652022419-a9419f74343d', '1527814050087-3793815479db',
                '1625842268584-8f3296236761', '1598327105666-5b89351aff97',
                '1606220945770-b5b6c2c55bf1', '1523275335684-37898b6baf30',
                '1552674605-db6ffd4facb5', '1598289431512-b97b0917affc',
                '1534274988757-a28bf1a57c17', '1495446815901-a7297e633e8d',
                '1512820790803-83ca734da794', '1508061253366-f7da158b6d46',
                '1559181567-c3190ca9959b', '1511497584788-876760111969',
                '1551632811-561732d1e306', '1596461404969-9ae70f2830c1',
                '1528360983277-13d401cdc186', '1600166898405-da9535204843'
            ])[gs.number]
        ) AS image_url
    FROM vendors v
    CROSS JOIN generate_series(1, 50) AS gs(number)
), inserted_products AS (
    INSERT INTO products (
        name, brand, price, description, category, slug, sku, short_description,
        stock, reserved_stock, min_stock, max_stock, thumbnail_url, rating_avg,
        rating_count, popularity_score, is_available, created_at, updated_at, vendor_id
    )
    SELECT
        product_name,
        business_name,
        (19.90 + number * 3.25)::numeric(10, 2),
        format('Produit de demonstration ajoute par %s avec une image Internet.', business_name),
        COALESCE(NULLIF((SELECT main_category FROM vendors WHERE vendors.id = vendor_products.vendor_id), ''), 'Autre'),
        product_slug,
        product_sku,
        format('Produit %s de la boutique %s.', number, business_name),
        25 + number,
        0,
        5,
        200,
        image_url,
        4.0,
        0,
        number::real,
        TRUE,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP,
        vendor_id
    FROM vendor_products
    WHERE NOT EXISTS (
        SELECT 1 FROM products existing WHERE existing.sku = vendor_products.product_sku
    )
    RETURNING id, thumbnail_url
)
INSERT INTO product_image_urls (product_id, image_url)
SELECT id, thumbnail_url
FROM inserted_products;
