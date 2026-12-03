WITH seed_users AS (
    SELECT u.id AS user_id,
           SUBSTRING(u.email FROM 'recseed\.user\.([0-9]+)@')::INTEGER AS user_no
    FROM users u
    WHERE u.email LIKE 'recseed.user.%@mawjoude.test'
),
product_pool AS (
    SELECT p.id AS product_id,
           ROW_NUMBER() OVER (ORDER BY p.id) AS product_no,
           COUNT(*) OVER () AS product_count
    FROM products p
),
review_seed AS (
    SELECT seed.review_no,
           product.product_id,
           buyer.user_id,
           CASE
               WHEN seed.review_no % 100 < 50 THEN 5
               WHEN seed.review_no % 100 < 75 THEN 4
               WHEN seed.review_no % 100 < 90 THEN 3
               WHEN seed.review_no % 100 < 97 THEN 2
               ELSE 1
           END AS rating
    FROM generate_series(0, 24999) AS seed(review_no)
    JOIN product_pool product
      ON product.product_no = (seed.review_no % product.product_count) + 1
    JOIN seed_users buyer
      ON buyer.user_no = 101 + (
          (FLOOR(seed.review_no::NUMERIC / product.product_count)::INTEGER
           + ((seed.review_no % product.product_count) * 37)) % 200
      )
)
INSERT INTO reviews (
    user_id, product_id, rating, comment, approved, reported, created_at, updated_at
)
SELECT user_id,
       product_id,
       rating,
       CASE
           WHEN review_no % 4 = 0 THEN
               CASE FLOOR(review_no::NUMERIC / 4)::INTEGER % 4
                   WHEN 0 THEN 'منتج جيد جدا، الجودة ممتازة والاستعمال سهل.'
                   WHEN 1 THEN 'اختيار موفق، أنصح به للاستخدام اليومي.'
                   WHEN 2 THEN 'تجربة جميلة والمنتج مطابق للوصف.'
                   ELSE 'جودة جيدة وتوصيل سريع، شكرا.'
               END
           ELSE
               CASE review_no % 5
                   WHEN 0 THEN 'Produit conforme, agréable à utiliser et bien présenté.'
                   WHEN 1 THEN 'Très bon rapport qualité-prix, je recommande cet achat.'
                   WHEN 2 THEN 'Bonne qualité et livraison soignée. Satisfait de mon choix.'
                   WHEN 3 THEN 'Article pratique, fidèle à la description du catalogue.'
                   ELSE 'Une belle découverte, utile au quotidien et bien fini.'
               END
       END,
       TRUE,
       FALSE,
       CURRENT_TIMESTAMP - ((review_no % 365) + 1) * INTERVAL '1 day',
       CURRENT_TIMESTAMP
FROM review_seed
ON CONFLICT (user_id, product_id) DO NOTHING;
