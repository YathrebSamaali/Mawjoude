-- Seed three demonstration orders for every vendor that has products.
-- References are deterministic so this migration is safe to run once or more.

DO $$
DECLARE
    vendor_record RECORD;
    product_id BIGINT;
    product_price NUMERIC(10, 2);
    product_count INTEGER;
    customer_id BIGINT;
    new_order_id BIGINT;
    new_seller_order_id BIGINT;
    order_number INTEGER;
    order_quantity INTEGER;
    order_subtotal NUMERIC(10, 2);
    commission_rate NUMERIC(5, 2);
    commission_amount NUMERIC(10, 2);
    vendor_amount NUMERIC(10, 2);
    order_status VARCHAR(30);
    seller_status VARCHAR(30);
    order_reference VARCHAR(255);
BEGIN
    SELECT u.id
    INTO customer_id
    FROM users u
    WHERE u.is_active = TRUE
    ORDER BY u.id
    LIMIT 1;

    FOR vendor_record IN
        SELECT v.id, v.business_name, COALESCE(v.commission_rate, 0.00) AS commission_rate
        FROM vendors v
        WHERE EXISTS (
            SELECT 1
            FROM products p
            WHERE p.vendor_id = v.id
        )
        ORDER BY v.id
    LOOP
        SELECT COUNT(*)::INTEGER
        INTO product_count
        FROM products p
        WHERE p.vendor_id = vendor_record.id;

        FOR order_number IN 1..3 LOOP
            order_reference := format('SEED-VENDOR-%s-ORDER-%s', vendor_record.id, order_number);

            SELECT p.id, p.price
            INTO product_id, product_price
            FROM products p
            WHERE p.vendor_id = vendor_record.id
            ORDER BY p.id
            OFFSET ((order_number - 1) % product_count)
            LIMIT 1;

            order_quantity := order_number;
            order_subtotal := (product_price * order_quantity)::NUMERIC(10, 2);
            commission_rate := vendor_record.commission_rate;
            commission_amount := ROUND(order_subtotal * commission_rate / 100.00, 2);
            vendor_amount := order_subtotal - commission_amount;

            order_status := CASE order_number
                WHEN 1 THEN 'PENDING'
                WHEN 2 THEN 'PROCESSING'
                ELSE 'DELIVERED'
            END;

            seller_status := CASE order_number
                WHEN 1 THEN 'PENDING'
                WHEN 2 THEN 'PREPARING'
                ELSE 'RECEIVED_AT_HUB'
            END;

            new_order_id := NULL;
            new_seller_order_id := NULL;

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
                order_subtotal + 7.00,
                7.00,
                order_subtotal,
                0.00,
                commission_amount,
                vendor_amount,
                'Client',
                'Demo',
                'demo@example.com',
                '+212600000000',
                '10 rue de la Demo',
                'Casablanca',
                '20000',
                'Maroc',
                'CASH_ON_DELIVERY',
                'STANDARD',
                'PAID',
                order_reference,
                order_status,
                CURRENT_TIMESTAMP - ((3 - order_number) * INTERVAL '2 days'),
                CURRENT_TIMESTAMP
            )
            ON CONFLICT (transaction_reference) DO NOTHING
            RETURNING id INTO new_order_id;

            IF new_order_id IS NULL THEN
                CONTINUE;
            END IF;

            INSERT INTO seller_orders (
                order_id, vendor_id, status, subtotal, discount_amount,
                commission_rate, commission_amount, vendor_amount,
                created_at, updated_at
            )
            VALUES (
                new_order_id, vendor_record.id, seller_status, order_subtotal,
                0.00, commission_rate, commission_amount, vendor_amount,
                CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
            )
            RETURNING id INTO new_seller_order_id;

            INSERT INTO order_items (
                order_id, seller_order_id, product_id, quantity, price,
                commission_amount, vendor_net_amount, commission_rate
            )
            VALUES (
                new_order_id, new_seller_order_id, product_id, order_quantity,
                product_price, commission_amount, vendor_amount, commission_rate
            );
        END LOOP;
    END LOOP;
END $$;

-- Confirm the number of seeded orders per vendor, including zzen when present.
-- SELECT v.business_name, COUNT(so.id) AS seeded_orders
-- FROM vendors v
-- LEFT JOIN seller_orders so ON so.vendor_id = v.id
--    AND so.order_id IN (SELECT id FROM orders WHERE transaction_reference LIKE 'SEED-VENDOR-%')
-- GROUP BY v.id, v.business_name
-- ORDER BY v.business_name;
