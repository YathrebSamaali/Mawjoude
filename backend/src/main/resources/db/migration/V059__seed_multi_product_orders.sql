DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conrelid = 'orders'::REGCLASS
          AND conname = 'orders_status_check'
          AND POSITION('REFUNDED' IN UPPER(pg_get_constraintdef(oid))) = 0
    ) THEN
        ALTER TABLE orders DROP CONSTRAINT orders_status_check;
        ALTER TABLE orders
            ADD CONSTRAINT orders_status_check
            CHECK (status IN (
                'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED',
                'DELIVERED', 'COMPLETED', 'CANCELLED', 'RETURNED', 'REFUNDED'
            ));
    END IF;
END $$;

WITH seed_users AS (
    SELECT u.id AS user_id,
           SUBSTRING(u.email FROM 'recseed\.user\.([0-9]+)@')::INTEGER AS user_no
    FROM users u
    WHERE u.email LIKE 'recseed.user.%@mawjoude.test'
),
product_base AS (
    SELECT p.id AS product_id,
           p.price,
           p.name,
           p.category,
           ROW_NUMBER() OVER (ORDER BY p.id) AS global_no
    FROM products p
    WHERE p.is_available = TRUE
),
product_groups AS (
    SELECT product_id,
           price,
           CASE
               WHEN LOWER(COALESCE(name, '') || ' ' || COALESCE(category, ''))
                    ~ '(smartphone|electron|chargeur|coque|usb|ordinateur|tablette|écouteur)'
                   THEN 'electronics'
               WHEN LOWER(COALESCE(name, '') || ' ' || COALESCE(category, ''))
                    ~ '(sport|yoga|gourde|fitness|legging|tapis|randonnée|trail)'
                   THEN 'sport'
               WHEN LOWER(COALESCE(name, '') || ' ' || COALESCE(category, ''))
                    ~ '(artisan|bougie|mug|panier|maison|céramique|vaisselle|déco)'
                   THEN 'home'
               ELSE CASE global_no % 3
                   WHEN 0 THEN 'electronics'
                   WHEN 1 THEN 'sport'
                   ELSE 'home'
               END
           END AS bundle_group
    FROM product_base
),
product_pool AS (
    SELECT product_id,
           price,
           bundle_group,
           ROW_NUMBER() OVER (PARTITION BY bundle_group ORDER BY product_id) AS product_no,
           COUNT(*) OVER (PARTITION BY bundle_group) AS product_count
    FROM product_groups
),
order_plan AS (
    SELECT seed.order_no,
           'MAWJOUDE-SEED-' || LPAD(seed.order_no::TEXT, 4, '0') AS transaction_reference,
           buyer.user_id,
           CASE
               WHEN seed.order_no <= 350 THEN 'DELIVERED'
               WHEN seed.order_no <= 425 THEN 'PENDING'
               WHEN seed.order_no <= 475 THEN 'CANCELLED'
               ELSE 'REFUNDED'
           END AS status,
           CASE
               WHEN seed.order_no <= 350 THEN 'DELIVERED'
               WHEN seed.order_no <= 425 THEN 'PENDING'
               WHEN seed.order_no <= 475 THEN 'FAILED'
               ELSE 'REFUNDED'
           END AS payment_status,
           CASE WHEN seed.order_no <= 350 THEN 2 + (seed.order_no % 5) ELSE 1 END AS item_count,
           CASE seed.order_no % 3
               WHEN 0 THEN 'electronics'
               WHEN 1 THEN 'sport'
               ELSE 'home'
           END AS bundle_group,
           CASE
               WHEN seed.order_no <= 40
                   THEN CURRENT_TIMESTAMP - ((seed.order_no - 1) % 28) * INTERVAL '1 day'
               ELSE CURRENT_TIMESTAMP - INTERVAL '12 months'
                    + ((seed.order_no * 97) % 335) * INTERVAL '1 day'
           END AS created_at
    FROM generate_series(1, 500) AS seed(order_no)
    JOIN seed_users buyer
      ON buyer.user_no = 101 + ((seed.order_no * 37) % 200)
),
expanded_items AS (
    SELECT plan.order_no,
           plan.transaction_reference,
           plan.user_id,
           plan.status,
           plan.payment_status,
           plan.created_at,
           pool.product_id,
           pool.price
    FROM order_plan plan
    CROSS JOIN LATERAL generate_series(1, plan.item_count) AS item(item_no)
    JOIN product_pool pool
      ON pool.bundle_group = plan.bundle_group
     AND pool.product_no = ((plan.order_no * 11 + item.item_no * 7 - 1) % pool.product_count) + 1
),
order_totals AS (
    SELECT plan.order_no,
           plan.transaction_reference,
           plan.user_id,
           plan.status,
           plan.payment_status,
           plan.created_at,
           plan.item_count,
           COALESCE(SUM(items.price), 0)::NUMERIC(10, 2) AS subtotal
    FROM order_plan plan
    LEFT JOIN expanded_items items ON items.order_no = plan.order_no
    GROUP BY plan.order_no, plan.transaction_reference, plan.user_id,
             plan.status, plan.payment_status, plan.created_at, plan.item_count
),
inserted_orders AS (
    INSERT INTO orders (
        user_id, total, delivery_fee, subtotal, discount_amount,
        total_commission, vendor_net_total, customer_first_name,
        customer_last_name, customer_email, customer_phone,
        shipping_address, shipping_city, shipping_postal_code,
        shipping_country, payment_method, delivery_method,
        payment_status, transaction_reference, status, created_at, updated_at
    )
    SELECT totals.user_id,
           totals.subtotal + 7.00,
           7.00,
           totals.subtotal,
           0.00,
           0.00,
           totals.subtotal,
           'Client',
           'Mawjoude',
           'recseed.order.' || LPAD(totals.order_no::TEXT, 4, '0') || '@mawjoude.test',
           '+212600000000',
           'Adresse de test ' || totals.order_no,
           (ARRAY['Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir'])[((totals.order_no - 1) % 6) + 1],
           '20000',
           'Maroc',
           'CARD',
           'STANDARD',
           totals.payment_status,
           totals.transaction_reference,
           totals.status,
           totals.created_at,
           CURRENT_TIMESTAMP
    FROM order_totals totals
    ON CONFLICT (transaction_reference) DO NOTHING
    RETURNING id, transaction_reference
)
INSERT INTO order_items (
    order_id, seller_order_id, product_id, quantity, price,
    commission_amount, vendor_net_amount, commission_rate
)
SELECT inserted.id,
       NULL,
       item.product_id,
       1,
       item.price,
       0.00,
       0.00,
       0.00
FROM inserted_orders inserted
JOIN expanded_items item
  ON item.transaction_reference = inserted.transaction_reference;

INSERT INTO user_activity (
    user_id, product_id, activity_type, category_id, occurred_at, metadata
)
SELECT sales_order.user_id,
       line.product_id,
       'PURCHASE',
       product.category_id,
       sales_order.created_at,
       jsonb_build_object(
           'dataset', 'mawjoude_seed_v1',
           'source', 'delivered_seed_order',
           'seed_order_id', sales_order.id
       )
FROM orders sales_order
JOIN order_items line ON line.order_id = sales_order.id
JOIN products product ON product.id = line.product_id
WHERE sales_order.transaction_reference LIKE 'MAWJOUDE-SEED-%'
  AND sales_order.status = 'DELIVERED'
  AND NOT EXISTS (
      SELECT 1
      FROM user_activity existing
      WHERE existing.metadata->>'seed_order_id' = sales_order.id::TEXT
        AND existing.product_id = line.product_id
  );
