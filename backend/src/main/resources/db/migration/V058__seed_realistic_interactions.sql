WITH seed_users AS (
    SELECT u.id AS user_id,
           SUBSTRING(u.email FROM 'recseed\.user\.([0-9]+)@')::INTEGER AS user_no
    FROM users u
    WHERE u.email LIKE 'recseed.user.%@mawjoude.test'
),
category_pool AS (
    SELECT category_id,
           ROW_NUMBER() OVER (ORDER BY category_id) AS category_no,
           COUNT(*) OVER () AS category_count
    FROM (
        SELECT DISTINCT category_id
        FROM products
        WHERE is_available = TRUE AND category_id IS NOT NULL
    ) product_categories
),
products_by_category AS (
    SELECT id AS product_id,
           category_id,
           ROW_NUMBER() OVER (PARTITION BY category_id ORDER BY id) AS product_no,
           COUNT(*) OVER (PARTITION BY category_id) AS product_count
    FROM products
    WHERE is_available = TRUE AND category_id IS NOT NULL
),
numbered_events AS (
    SELECT event.event_no,
           u.user_id,
           u.user_no,
           ROW_NUMBER() OVER (PARTITION BY u.user_id ORDER BY event.event_no) - 1 AS local_event_no,
           CASE
               WHEN u.user_no <= 100 THEN 1 + (u.user_no % 5)
               WHEN u.user_no <= 250 THEN 20 + (u.user_no % 60)
               ELSE 100 + (u.user_no % 401)
           END AS distinct_product_target
    FROM generate_series(0, 79999) AS event(event_no)
    JOIN seed_users u ON u.user_no = 61 + (event.event_no % 240)
),
assigned_events AS (
    SELECT n.*,
           CASE
               WHEN n.local_event_no = 332 AND n.user_no BETWEEN 101 AND 200
                   THEN n.distinct_product_target
               ELSE n.local_event_no % n.distinct_product_target
           END AS product_slot,
           CASE
               WHEN n.event_no % 40000 < 20900 THEN 'VIEW_PRODUCT'
               WHEN n.event_no % 40000 < 28500 THEN 'CLICK_PRODUCT'
               WHEN n.event_no % 40000 < 32300 THEN 'ADD_TO_CART'
               WHEN n.event_no % 40000 < 34960 THEN 'ADD_TO_WISHLIST'
               WHEN n.event_no % 40000 < 36480 THEN 'PURCHASE'
               WHEN n.event_no % 40000 < 37240 THEN 'RATING'
               WHEN n.event_no % 40000 < 37620 THEN 'REVIEW'
               WHEN n.event_no % 40000 < 38000 THEN
                   CASE WHEN n.event_no % 2 = 0 THEN 'SEARCH' ELSE 'VIEW_CATEGORY' END
               WHEN n.event_no % 40000 < 39000 THEN 'REMOVE_FROM_CART'
               ELSE 'REMOVE_FROM_WISHLIST'
           END AS activity_type
    FROM numbered_events n
),
product_events AS (
    SELECT e.*,
           cp.category_id,
           p.product_id
    FROM assigned_events e
    JOIN category_pool cp
      ON cp.category_no = (e.product_slot % cp.category_count) + 1
    JOIN products_by_category p
      ON p.category_id = cp.category_id
     AND p.product_no = (FLOOR(e.product_slot::NUMERIC / cp.category_count)::INTEGER % p.product_count) + 1
)
INSERT INTO user_activity (
    user_id, product_id, activity_type, category_id, occurred_at, metadata
)
SELECT user_id,
       product_id,
       activity_type,
       category_id,
       CASE
           WHEN local_event_no = 332 AND user_no BETWEEN 101 AND 200
               THEN CURRENT_TIMESTAMP - ((event_no % 25) + 1) * INTERVAL '1 day'
           WHEN event_no % 100 < 6
               THEN TIMESTAMP '2025-11-28 12:00:00' + (event_no % 5) * INTERVAL '1 day'
           WHEN event_no % 100 < 12
               THEN TIMESTAMP '2026-03-01 12:00:00' + (event_no % 30) * INTERVAL '1 day'
           ELSE CURRENT_TIMESTAMP - ((event_no % 365) + 1) * INTERVAL '1 day'
       END,
       jsonb_build_object(
           'dataset', 'mawjoude_seed_v1',
           'seed_event', event_no,
           'cohort_segment', CASE
               WHEN user_no <= 100 THEN 'low_activity'
               WHEN user_no <= 250 THEN 'active'
               ELSE 'power_user'
           END
       )
FROM product_events;
