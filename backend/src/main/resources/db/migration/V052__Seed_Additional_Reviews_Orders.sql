-- Seed additional user reviews and order history for recommendation quality.
-- This data is intentionally deterministic and idempotent.

WITH review_candidates AS (
    SELECT u.id AS user_id,
           p.id AS product_id,
           ((u.id * 17 + p.id * 13) % 5) + 1 AS rating,
           CASE ((u.id * 17 + p.id * 13) % 5)
               WHEN 0 THEN 'Très satisfait, produit fiable et bien fini.'
               WHEN 1 THEN 'Bonne qualité, livraison rapide et agréable à utiliser.'
               WHEN 2 THEN 'Conforme à la description, utile dans le quotidien.'
               WHEN 3 THEN 'Produit solide avec un bon rapport qualité/prix.'
               ELSE 'Très bon achat, j''ai recommandé ce produit à plusieurs proches.'
           END AS comment
    FROM users u
    JOIN products p ON p.is_available = TRUE
    WHERE u.is_active = TRUE
      AND ((u.id + p.id) % 3 = 0 OR (u.id * p.id) % 11 = 0)
)
INSERT INTO reviews (user_id, product_id, rating, comment, approved, reported, created_at, updated_at)
SELECT user_id, product_id, rating, comment, TRUE, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM review_candidates rc
ON CONFLICT (user_id, product_id) DO UPDATE
SET rating = EXCLUDED.rating,
    comment = EXCLUDED.comment,
    approved = TRUE,
    reported = FALSE,
    updated_at = CURRENT_TIMESTAMP;

DO $$
DECLARE
    customer_id BIGINT;
    product_row RECORD;
    order_idx INTEGER;
    order_id_value BIGINT;
    seller_order_id_value BIGINT;
    subtotal_value NUMERIC(10,2);
    delivery_fee_value NUMERIC(10,2);
    total_value NUMERIC(10,2);
    total_commission_value NUMERIC(10,2);
    vendor_net_total_value NUMERIC(10,2);
    vendor_id_value BIGINT;
    vendor_rate NUMERIC(5,2);
    order_status VARCHAR(30);
    seller_status VARCHAR(30);
    tx_ref VARCHAR(255);
BEGIN
    SELECT id INTO customer_id
    FROM users
    WHERE is_active = TRUE
    ORDER BY id
    LIMIT 1;

    IF customer_id IS NULL THEN
        RETURN;
    END IF;

    FOR product_row IN
        SELECT p.id AS product_id,
               p.price,
               p.vendor_id,
               p.category_id
        FROM products p
        WHERE p.is_available = TRUE
          AND p.vendor_id IS NOT NULL
        ORDER BY p.id
        LIMIT 120
    LOOP
        FOR order_idx IN 1..2 LOOP
            subtotal_value := ROUND(product_row.price * (order_idx + 1), 2);
            delivery_fee_value := 7.00;
            total_value := subtotal_value + delivery_fee_value;
            vendor_id_value := product_row.vendor_id;
            IF vendor_id_value IS NULL THEN
                CONTINUE;
            END IF;
            vendor_rate := COALESCE((SELECT v.commission_rate FROM vendors v WHERE v.id = vendor_id_value), 0.00);
            total_commission_value := ROUND(total_value * vendor_rate / 100.00, 2);
            vendor_net_total_value := ROUND(total_value - total_commission_value, 2);
            order_status := CASE order_idx
                WHEN 1 THEN 'PENDING'
                ELSE 'DELIVERED'
            END;
            seller_status := CASE order_idx
                WHEN 1 THEN 'PREPARING'
                ELSE 'RECEIVED_AT_HUB'
            END;
            tx_ref := format('DEMO-ORDER-%s-%s', product_row.product_id, order_idx);

            INSERT INTO orders (
                user_id, total, delivery_fee, subtotal, discount_amount,
                total_commission, vendor_net_total, customer_first_name,
                customer_last_name, customer_email, customer_phone,
                shipping_address, shipping_city, shipping_postal_code,
                shipping_country, payment_method, delivery_method,
                payment_status, transaction_reference, status, created_at,
                updated_at
            )
            VALUES (
                customer_id,
                total_value,
                delivery_fee_value,
                subtotal_value,
                0.00,
                total_commission_value,
                vendor_net_total_value,
                'Client',
                'Demo',
                'demo.user@example.com',
                '+212600000000',
                '12 Avenue Demo',
                'Casablanca',
                '20000',
                'Maroc',
                'CARD',
                'STANDARD',
                'PAID',
                tx_ref,
                order_status,
                CURRENT_TIMESTAMP - ((order_idx * 3) * INTERVAL '1 day'),
                CURRENT_TIMESTAMP
            )
            ON CONFLICT (transaction_reference) DO NOTHING
            RETURNING id INTO order_id_value;

            IF order_id_value IS NULL THEN
                CONTINUE;
            END IF;

            INSERT INTO seller_orders (
                order_id, vendor_id, status, subtotal, discount_amount,
                commission_rate, commission_amount, vendor_amount,
                created_at, updated_at
            )
            VALUES (
                order_id_value,
                vendor_id_value,
                seller_status,
                subtotal_value,
                0.00,
                vendor_rate,
                total_commission_value,
                vendor_net_total_value,
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            )
            ON CONFLICT (order_id, vendor_id) DO NOTHING
            RETURNING id INTO seller_order_id_value;

            IF seller_order_id_value IS NOT NULL THEN
                INSERT INTO order_items (
                    order_id, seller_order_id, product_id, quantity, price,
                    commission_amount, vendor_net_amount, commission_rate
                )
                SELECT
                    order_id_value,
                    seller_order_id_value,
                    product_row.product_id,
                    order_idx + 1,
                    product_row.price,
                    total_commission_value,
                    vendor_net_total_value,
                    vendor_rate
                WHERE NOT EXISTS (
                    SELECT 1
                    FROM order_items existing
                    WHERE existing.order_id = order_id_value
                      AND existing.seller_order_id = seller_order_id_value
                      AND existing.product_id = product_row.product_id
                );
            END IF;
        END LOOP;
    END LOOP;
END $$;
