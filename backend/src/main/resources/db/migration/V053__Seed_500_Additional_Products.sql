DO $$
DECLARE
    v_vendor_count INTEGER;
    v_category_count INTEGER;
    v_category_id BIGINT;
    v_vendor_id BIGINT;
    v_category_name TEXT;
    v_name TEXT;
    v_brand TEXT;
    v_price NUMERIC(10, 2);
    v_description TEXT;
    v_short_description TEXT;
    v_stock INTEGER;
    v_rating_avg REAL;
    v_rating_count INTEGER;
    v_popularity_score REAL;
    i INTEGER;
BEGIN
    SELECT COUNT(*) INTO v_vendor_count
    FROM vendors
    WHERE is_active = TRUE;

    SELECT COUNT(*) INTO v_category_count
    FROM categories
    WHERE is_active = TRUE;

    IF v_vendor_count = 0 OR v_category_count = 0 THEN
        RETURN;
    END IF;

    FOR i IN 1..500 LOOP
        SELECT id, name
        INTO v_category_id, v_category_name
        FROM categories
        WHERE is_active = TRUE
        ORDER BY id
        OFFSET ((i - 1) % v_category_count)
        LIMIT 1;

        SELECT id
        INTO v_vendor_id
        FROM vendors
        WHERE is_active = TRUE
        ORDER BY id
        OFFSET ((i - 1) % v_vendor_count)
        LIMIT 1;

        v_name := format('%s %s', v_category_name, i);

        v_brand := CASE (i % 8)
            WHEN 0 THEN 'NOVA'
            WHEN 1 THEN 'VOLTIX'
            WHEN 2 THEN 'MEDINA'
            WHEN 3 THEN 'LUMIERE'
            WHEN 4 THEN 'AZURE'
            WHEN 5 THEN 'RIVET'
            WHEN 6 THEN 'NOMAD'
            ELSE 'ATLAS'
        END;

        v_price := ROUND(19.90 + ((i % 40) * 4.25) + ((i % 9) * 1.35), 2);
        v_description := format(
            'Produit additionnel %s pour la catégorie %s, pensé pour améliorer l’expérience quotidienne avec un bon rapport qualité/prix.',
            i,
            v_category_name
        );
        v_short_description := 'Produit de démonstration pour enrichir le catalogue et améliorer les recommandations.';
        v_stock := 15 + (i % 180);
        v_rating_avg := ROUND(3.5 + ((i % 15) * 0.2), 2);
        v_rating_count := 12 + (i % 120);
        v_popularity_score := ROUND(20 + (i % 75) + ((i * 7) % 18), 2);

        INSERT INTO products (
            name,
            brand,
            price,
            description,
            category,
            category_id,
            slug,
            sku,
            short_description,
            stock,
            reserved_stock,
            min_stock,
            max_stock,
            rating_avg,
            rating_count,
            popularity_score,
            is_available,
            vendor_id,
            created_at,
            updated_at
        )
        VALUES (
            v_name,
            v_brand,
            v_price,
            v_description,
            v_category_name,
            v_category_id,
            lower(regexp_replace(v_name, '[^a-z0-9]+', '-', 'g')) || '-' || i,
            'EXTRA-' || LPAD(i::text, 5, '0'),
            v_short_description,
            v_stock,
            0,
            5,
            200,
            v_rating_avg,
            v_rating_count,
            v_popularity_score,
            TRUE,
            v_vendor_id,
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
        )
        ON CONFLICT (sku) DO NOTHING;
    END LOOP;
END $$;
