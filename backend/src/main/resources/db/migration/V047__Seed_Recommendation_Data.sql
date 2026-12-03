-- Seed category links and a small interaction history for recommendation demos.
INSERT INTO categories (name, slug, description, is_active, created_at, updated_at)
SELECT category_name,
       COALESCE(NULLIF(TRIM(BOTH '-' FROM REGEXP_REPLACE(LOWER(category_name), '[^a-z0-9]+', '-', 'g')), ''), 'category'),
       'Catégorie de produits',
       TRUE,
       CURRENT_TIMESTAMP,
       CURRENT_TIMESTAMP
FROM (
    SELECT DISTINCT ON (LOWER(BTRIM(category))) BTRIM(category) AS category_name
    FROM products
    WHERE NULLIF(BTRIM(category), '') IS NOT NULL
    ORDER BY LOWER(BTRIM(category)), BTRIM(category)
) product_categories
ON CONFLICT (name) DO NOTHING;

UPDATE products product
SET category_id = category.id
FROM categories category
WHERE product.category_id IS NULL
  AND NULLIF(BTRIM(product.category), '') IS NOT NULL
  AND LOWER(BTRIM(product.category)) = LOWER(BTRIM(category.name));

WITH seeded_users AS (
    SELECT id
    FROM users
    WHERE email IN ('jean@example.com', 'marie@example.com')
),
ranked_products AS (
    SELECT id, category_id, ROW_NUMBER() OVER (ORDER BY id) AS product_rank
    FROM products
    WHERE is_available = TRUE
),
recommendation_events AS (
    SELECT user_account.id AS user_id,
           product.id AS product_id,
           product.category_id,
           'VIEW_PRODUCT' AS activity_type,
           product.product_rank
    FROM seeded_users user_account
    CROSS JOIN ranked_products product
    UNION ALL
    SELECT user_account.id,
           product.id,
           product.category_id,
           'ADD_TO_CART',
           product.product_rank
    FROM seeded_users user_account
    CROSS JOIN ranked_products product
    WHERE product.product_rank % 4 = 0
    UNION ALL
    SELECT user_account.id,
           product.id,
           product.category_id,
           'PURCHASE',
           product.product_rank
    FROM seeded_users user_account
    CROSS JOIN ranked_products product
    WHERE product.product_rank % 10 = 0
)
INSERT INTO user_activity (user_id, product_id, activity_type, category_id, occurred_at, metadata)
SELECT event.user_id,
       event.product_id,
       event.activity_type,
       event.category_id,
       CURRENT_TIMESTAMP - (event.product_rank % 30) * INTERVAL '1 day',
       jsonb_build_object('source', 'flyway_demo_seed', 'dataset', 'recommendation_demo_v1')
FROM recommendation_events event
WHERE NOT EXISTS (
    SELECT 1
    FROM user_activity existing
    WHERE existing.user_id = event.user_id
      AND existing.product_id = event.product_id
      AND existing.activity_type = event.activity_type
      AND existing.metadata->>'dataset' = 'recommendation_demo_v1'
);