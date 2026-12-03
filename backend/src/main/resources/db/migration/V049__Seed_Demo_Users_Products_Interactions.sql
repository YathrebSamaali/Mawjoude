INSERT INTO users (
    name, first_name, last_name, email, password, city, preferences,
    is_active, email_verified, role, failed_login_attempts,
    must_change_password, created_at, updated_at
)
SELECT demo_user.first_name || ' ' || demo_user.last_name,
       demo_user.first_name,
       demo_user.last_name,
       demo_user.email,
       credentials.password,
       demo_user.city,
       demo_user.preferences,
       TRUE,
       TRUE,
       'USER',
       0,
       FALSE,
       CURRENT_TIMESTAMP,
       CURRENT_TIMESTAMP
FROM (VALUES
    ('Amine', 'Tazi', 'amine.tazi@example.com', 'Casablanca', 'electronique, sport'),
    ('Nour', 'Bennani', 'nour.bennani@example.com', 'Rabat', 'maison, decoration'),
    ('Yassine', 'Alaoui', 'yassine.alaoui@example.com', 'Marrakech', 'mode, sport'),
    ('Aya', 'Fassi', 'aya.fassi@example.com', 'Fes', 'livres, jouets'),
    ('Adam', 'Mansouri', 'adam.mansouri@example.com', 'Casablanca', 'electronique'),
    ('Lina', 'Chakir', 'lina.chakir@example.com', 'Tanger', 'mode, maison'),
    ('Sami', 'Rami', 'sami.rami@example.com', 'Agadir', 'sport, alimentation'),
    ('Maya', 'Naciri', 'maya.naciri@example.com', 'Rabat', 'jouets, livres'),
    ('Othmane', 'Berrada', 'othmane.berrada@example.com', 'Essaouira', 'artisanat, maison'),
    ('Salma', 'Kabbaj', 'salma.kabbaj@example.com', 'Marrakech', 'mode, sport'),
    ('Ilyas', 'Amrani', 'ilyas.amrani@example.com', 'Casablanca', 'electronique'),
    ('Hiba', 'Ouazzani', 'hiba.ouazzani@example.com', 'Essaouira', 'artisanat')
) AS demo_user(first_name, last_name, email, city, preferences)
CROSS JOIN (VALUES ('$2a$10$nS6vfKrH2yPqZSPYv/Dj.u0YvzE/pS2Y0yp5yL8q2X.fQ7Yly')) AS credentials(password)
WHERE NOT EXISTS (
    SELECT 1 FROM users existing WHERE existing.email = demo_user.email
);

INSERT INTO products (
    name, brand, price, description, category, slug, sku, short_description,
    stock, reserved_stock, min_stock, max_stock, thumbnail_url, rating_avg,
    rating_count, popularity_score, is_available, created_at, updated_at
)
SELECT product.name,
       product.brand,
       product.price,
       product.description,
       product.category,
       product.slug,
       product.sku,
       product.short_description,
       product.stock,
       0,
       2,
       100,
       product.thumbnail_url,
       product.rating_avg,
       product.rating_count,
       product.popularity_score,
       TRUE,
       CURRENT_TIMESTAMP,
       CURRENT_TIMESTAMP
FROM (VALUES
    ('Casque Bluetooth Studio', 'SoundPeak', 89.90, 'Casque sans fil avec reduction de bruit et autonomie longue duree.', 'Electronique', 'demo-casque-bluetooth-2026', 'REC-DEMO-2026-001', 'Un son clair pour le travail et les trajets.', 42, 4.7, 35, 81, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e'),
    ('Chargeur USB-C Rapide', 'Voltix', 24.90, 'Chargeur compact compatible avec les appareils USB-C.', 'Electronique', 'demo-chargeur-usbc-2026', 'REC-DEMO-2026-002', 'Recharge rapide au quotidien.', 78, 4.5, 21, 63, 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0'),
    ('Lampe de Bureau Arc', 'Lumiere', 45.00, 'Lampe orientable a intensite reglable pour le bureau.', 'Maison', 'demo-lampe-bureau-2026', 'REC-DEMO-2026-003', 'Un eclairage adapte a votre espace de travail.', 31, 4.6, 18, 49, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c'),
    ('Coussin Tisse Atlas', 'Rabat Maison', 32.00, 'Coussin decoratif avec housse en coton lavable.', 'Maison', 'demo-coussin-atlas-2026', 'REC-DEMO-2026-004', 'Une touche coloree pour le salon.', 54, 4.8, 28, 72, 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2'),
    ('Chemise en Lin Legere', 'Medina', 64.90, 'Chemise confortable en lin avec coupe droite.', 'Mode', 'demo-chemise-lin-2026', 'REC-DEMO-2026-005', 'Une piece facile a porter toute saison.', 37, 4.6, 26, 58, 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf'),
    ('Sac Urbain Compact', 'Atlas Leather', 74.90, 'Sac compact avec compartiments pour les essentiels.', 'Mode', 'demo-sac-urbain-2026', 'REC-DEMO-2026-006', 'Pratique pour les sorties en ville.', 25, 4.4, 17, 45, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa'),
    ('Tapis Yoga Confort', 'Nomad', 34.90, 'Tapis antiderapant avec sangle de transport.', 'Sport', 'demo-tapis-yoga-2026', 'REC-DEMO-2026-007', 'Une base stable pour vos entrainements.', 63, 4.7, 31, 76, 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2'),
    ('Gourde Isotherme Inox', 'Nomad', 21.90, 'Gourde en acier inoxydable, sans BPA.', 'Sport', 'demo-gourde-inox-2026', 'REC-DEMO-2026-008', 'Gardez vos boissons a temperature.', 86, 4.8, 42, 88, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8'),
    ('Roman Les Jardins Bleus', 'Lire Maroc', 18.90, 'Roman contemporain entre voyages et memoire familiale.', 'Livres', 'demo-roman-jardins-2026', 'REC-DEMO-2026-009', 'Une histoire a emporter partout.', 47, 4.7, 39, 73, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f'),
    ('Puzzle Animaux du Monde', 'Petit Monde', 19.90, 'Puzzle illustre de 100 pieces pour les curieux.', 'Jouets', 'demo-puzzle-animaux-2026', 'REC-DEMO-2026-010', 'Un jeu calme a partager en famille.', 58, 4.8, 34, 67, 'https://images.unsplash.com/photo-1606503153255-59d8b8b3b3d3'),
    ('Huile d Olive Bio', 'Green Pantry', 14.90, 'Huile extra vierge issue de vergers familiaux.', 'Alimentation', 'demo-huile-olive-2026', 'REC-DEMO-2026-011', 'Une huile locale pour la cuisine de tous les jours.', 69, 4.9, 51, 91, 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5'),
    ('Panier Tresse Artisanal', 'Atelier Nomade', 49.00, 'Panier tresse a la main en fibres naturelles.', 'Artisanat', 'demo-panier-tresse-2026', 'REC-DEMO-2026-012', 'Un rangement pratique fabrique artisanalement.', 22, 4.9, 24, 79, 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7')
) AS product(name, brand, price, description, category, slug, sku, short_description, stock, rating_avg, rating_count, popularity_score, thumbnail_url)
WHERE NOT EXISTS (
    SELECT 1 FROM products existing WHERE existing.sku = product.sku
);

INSERT INTO categories (name, slug, description, is_active, created_at, updated_at)
SELECT DISTINCT product.category,
       COALESCE(NULLIF(TRIM(BOTH '-' FROM REGEXP_REPLACE(LOWER(product.category), '[^a-z0-9]+', '-', 'g')), ''), 'category'),
       'Categorie de produits de demonstration',
       TRUE,
       CURRENT_TIMESTAMP,
       CURRENT_TIMESTAMP
FROM products product
WHERE product.sku LIKE 'REC-DEMO-2026-%'
ON CONFLICT (name) DO NOTHING;

UPDATE products product
SET category_id = category.id
FROM categories category
WHERE product.sku LIKE 'REC-DEMO-2026-%'
  AND product.category_id IS NULL
  AND LOWER(BTRIM(product.category)) = LOWER(BTRIM(category.name));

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
), ranked_products AS (
    SELECT id, category_id, ROW_NUMBER() OVER (ORDER BY sku) AS product_rank
    FROM products
    WHERE sku LIKE 'REC-DEMO-2026-%'
      AND is_available = TRUE
), events AS (
    SELECT seeded_user.id AS user_id,
           product.id AS product_id,
           product.category_id,
           seeded_user.user_rank,
           product.product_rank,
           'VIEW_PRODUCT' AS activity_type
    FROM seeded_users seeded_user
    CROSS JOIN ranked_products product
    UNION ALL
    SELECT seeded_user.id,
           product.id,
           product.category_id,
           seeded_user.user_rank,
           product.product_rank,
           'ADD_TO_CART'
    FROM seeded_users seeded_user
    CROSS JOIN ranked_products product
    WHERE (seeded_user.user_rank + product.product_rank) % 4 = 0
    UNION ALL
    SELECT seeded_user.id,
           product.id,
           product.category_id,
           seeded_user.user_rank,
           product.product_rank,
           'PURCHASE'
    FROM seeded_users seeded_user
    CROSS JOIN ranked_products product
    WHERE (seeded_user.user_rank * product.product_rank) % 11 = 0
    UNION ALL
    SELECT seeded_user.id,
           product.id,
           product.category_id,
           seeded_user.user_rank,
           product.product_rank,
           'ADD_TO_WISHLIST'
    FROM seeded_users seeded_user
    CROSS JOIN ranked_products product
    WHERE (seeded_user.user_rank + product.product_rank) % 7 = 0
)
INSERT INTO user_activity (user_id, product_id, activity_type, category_id, occurred_at, metadata)
SELECT event.user_id,
       event.product_id,
       event.activity_type,
       event.category_id,
       CURRENT_TIMESTAMP - ((event.user_rank * 3 + event.product_rank) % 45) * INTERVAL '1 day',
       jsonb_build_object('source', 'flyway_demo_seed', 'dataset', 'recommendation_demo_v2')
FROM events event
WHERE NOT EXISTS (
    SELECT 1
    FROM user_activity existing
    WHERE existing.user_id = event.user_id
      AND existing.product_id = event.product_id
      AND existing.activity_type = event.activity_type
      AND existing.metadata->>'dataset' = 'recommendation_demo_v2'
);