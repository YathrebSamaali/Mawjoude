WITH eligible_users AS (
    SELECT id, email
    FROM users
    WHERE email IN (
        'amine.tazi@example.com',
        'nour.bennani@example.com',
        'yassine.alaoui@example.com',
        'aya.fassi@example.com',
        'adam.mansouri@example.com',
        'lina.chakir@example.com',
        'sami.rami@example.com',
        'maya.naciri@example.com'
    )
      AND COALESCE(is_active, TRUE) = TRUE
),
eligible_products AS (
    SELECT p.id, p.category_id
    FROM products p
    WHERE p.is_available = TRUE
),
category_events AS (
    SELECT u.id AS user_id,
           NULL::BIGINT AS product_id,
           c.id AS category_id,
           'VIEW_CATEGORY' AS activity_type,
           ((u.id * 11 + c.id * 7) % 14) AS day_offset,
           ((u.id * 5 + c.id * 3) % 8) AS hour_offset,
           CONCAT(u.id, '-', c.id, '-', 'VIEW_CATEGORY') AS event_key
    FROM eligible_users u
    CROSS JOIN categories c
    WHERE (u.id + c.id) % 3 = 0
    UNION ALL
    SELECT u.id,
           NULL::BIGINT,
           c.id,
           'SEARCH',
           ((u.id * 7 + c.id * 5) % 16),
           ((u.id * 3 + c.id * 2) % 9),
           CONCAT(u.id, '-', c.id, '-', 'SEARCH')
    FROM eligible_users u
    CROSS JOIN categories c
    WHERE (u.id * c.id) % 5 = 0
),
product_events AS (
    SELECT u.id AS user_id,
           p.id AS product_id,
           p.category_id,
           CASE
               WHEN (u.id + p.id) % 5 = 0 THEN 'VIEW_PRODUCT'
               WHEN (u.id + p.id) % 5 = 1 THEN 'CLICK_PRODUCT'
               WHEN (u.id + p.id) % 5 = 2 THEN 'ADD_TO_CART'
               WHEN (u.id + p.id) % 5 = 3 THEN 'ADD_TO_WISHLIST'
               ELSE 'PURCHASE'
           END AS activity_type,
           ((u.id * 13 + p.id * 7) % 20) AS day_offset,
           ((u.id * 5 + p.id * 3) % 11) AS hour_offset,
           CONCAT(u.id, '-', p.id, '-', CASE
               WHEN (u.id + p.id) % 5 = 0 THEN 'VIEW_PRODUCT'
               WHEN (u.id + p.id) % 5 = 1 THEN 'CLICK_PRODUCT'
               WHEN (u.id + p.id) % 5 = 2 THEN 'ADD_TO_CART'
               WHEN (u.id + p.id) % 5 = 3 THEN 'ADD_TO_WISHLIST'
               ELSE 'PURCHASE'
           END) AS event_key
    FROM eligible_users u
    CROSS JOIN eligible_products p
    WHERE (u.id + p.id) % 2 = 0
)
INSERT INTO user_activity (user_id, product_id, activity_type, category_id, occurred_at, metadata)
SELECT event.user_id,
       event.product_id,
       event.activity_type,
       event.category_id,
       CURRENT_TIMESTAMP - (event.day_offset * INTERVAL '1 day') - (event.hour_offset * INTERVAL '1 hour'),
       jsonb_build_object(
           'source', 'manual_seed',
           'dataset', 'additional_interactions',
           'batch', 'V051',
           'event_key', event.event_key
       )
FROM (
    SELECT * FROM category_events
    UNION ALL
    SELECT * FROM product_events
) AS event
WHERE NOT EXISTS (
    SELECT 1
    FROM user_activity existing
    WHERE existing.user_id = event.user_id
      AND existing.product_id IS NOT DISTINCT FROM event.product_id
      AND existing.category_id IS NOT DISTINCT FROM event.category_id
      AND existing.activity_type = event.activity_type
      AND existing.metadata->>'event_key' = event.event_key
);
