WITH seeded_users AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY email) AS user_rank
    FROM users
    WHERE email IN (
        'amine.tazi@example.com', 'nour.bennani@example.com',
        'yassine.alaoui@example.com', 'aya.fassi@example.com',
        'adam.mansouri@example.com', 'lina.chakir@example.com',
        'sami.rami@example.com', 'maya.naciri@example.com',
        'othmane.berrada@example.com', 'salma.kabbaj@example.com',
        'ilyas.amrani@example.com', 'hiba.ouazzani@example.com'
    )
      AND COALESCE(is_active, TRUE) = TRUE
), ranked_products AS (
    SELECT id, category_id, ROW_NUMBER() OVER (ORDER BY id) AS product_rank
    FROM products
    WHERE is_available = TRUE
), interaction_pairs AS (
    SELECT seeded_user.id AS user_id,
           product.id AS product_id,
           product.category_id,
           seeded_user.user_rank,
           product.product_rank,
           visit.visit_number
    FROM seeded_users seeded_user
    CROSS JOIN ranked_products product
    CROSS JOIN generate_series(1, 3) AS visit(visit_number)
), events AS (
    SELECT user_id, product_id, category_id, user_rank, product_rank,
           visit_number, 'VIEW_PRODUCT' AS activity_type
    FROM interaction_pairs
    UNION ALL
    SELECT user_id, product_id, category_id, user_rank, product_rank,
           visit_number, 'CLICK_PRODUCT'
    FROM interaction_pairs
    WHERE (user_rank * 5 + product_rank * 3 + visit_number) % 3 = 0
    UNION ALL
    SELECT user_id, product_id, category_id, user_rank, product_rank,
           visit_number, 'ADD_TO_CART'
    FROM interaction_pairs
    WHERE (user_rank * 7 + product_rank * 5 + visit_number) % 7 = 0
    UNION ALL
    SELECT user_id, product_id, category_id, user_rank, product_rank,
           visit_number, 'PURCHASE'
    FROM interaction_pairs
    WHERE (user_rank * 11 + product_rank * 7 + visit_number) % 31 = 0
    UNION ALL
    SELECT user_id, product_id, category_id, user_rank, product_rank,
           visit_number, 'ADD_TO_WISHLIST'
    FROM interaction_pairs
    WHERE (user_rank * 3 + product_rank * 2 + visit_number) % 9 = 0
    UNION ALL
    SELECT user_id, product_id, category_id, user_rank, product_rank,
           visit_number, 'RATING'
    FROM interaction_pairs
    WHERE (user_rank * 13 + product_rank * 11 + visit_number) % 23 = 0
    UNION ALL
    SELECT user_id, product_id, category_id, user_rank, product_rank,
           visit_number, 'REVIEW'
    FROM interaction_pairs
    WHERE (user_rank * 17 + product_rank * 13 + visit_number) % 47 = 0
)
INSERT INTO user_activity (user_id, product_id, activity_type, category_id, occurred_at, metadata)
SELECT event.user_id,
       event.product_id,
       event.activity_type,
       event.category_id,
       CURRENT_TIMESTAMP
           - ((event.user_rank * 13 + event.product_rank * 7 + event.visit_number * 11) % 180) * INTERVAL '1 day'
           - event.visit_number * INTERVAL '2 hours',
       jsonb_build_object(
           'source', 'flyway_demo_seed',
           'dataset', 'recommendation_demo_v3',
           'event_key', CONCAT(event.user_id, '-', event.product_id, '-', event.activity_type, '-', event.visit_number)
       )
FROM events event
WHERE NOT EXISTS (
    SELECT 1
    FROM user_activity existing
    WHERE existing.user_id = event.user_id
      AND existing.product_id = event.product_id
      AND existing.activity_type = event.activity_type
      AND existing.metadata->>'dataset' = 'recommendation_demo_v3'
      AND existing.metadata->>'event_key' = CONCAT(event.user_id, '-', event.product_id, '-', event.activity_type, '-', event.visit_number)
);