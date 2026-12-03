WITH profiles AS (
    SELECT user_no,
           CASE
               WHEN user_no <= 60 THEN 'cold_start'
               WHEN user_no <= 100 THEN 'low_activity'
               WHEN user_no <= 250 THEN 'active'
               ELSE 'power_user'
           END AS segment,
           user_no % 5 = 0 AS is_arabic
    FROM generate_series(1, 300) AS seed(user_no)
), localized AS (
    SELECT p.*,
           CASE WHEN p.is_arabic THEN
               (ARRAY['سلمى', 'يوسف', 'مريم', 'آدم', 'ليلى', 'عمر', 'نور', 'ياسين', 'آية', 'حمزة'])[((p.user_no - 1) % 10) + 1]
           ELSE
               (ARRAY['Salma', 'Youssef', 'Meryem', 'Adam', 'Leila', 'Omar', 'Nour', 'Yassine', 'Aya', 'Hamza'])[((p.user_no - 1) % 10) + 1]
           END AS first_name,
           CASE WHEN p.is_arabic THEN
               (ARRAY['العلوي', 'بناني', 'الإدريسي', 'المرابط', 'الفاسي', 'التازي'])[((p.user_no - 1) % 6) + 1]
           ELSE
               (ARRAY['Alaoui', 'Bennani', 'El Idrissi', 'Mourabit', 'Fassi', 'Tazi'])[((p.user_no - 1) % 6) + 1]
           END AS last_name,
           CASE WHEN p.is_arabic THEN
               'التسوق، ' || (ARRAY['العناية', 'المنزل', 'الرياضة', 'القراءة', 'الحديقة'])[((p.user_no - 1) % 5) + 1]
           ELSE
               'shopping, ' || (ARRAY['beauté', 'maison', 'sport', 'lecture', 'jardin'])[((p.user_no - 1) % 5) + 1]
           END AS preferences
    FROM profiles p
)
INSERT INTO users (
    name, first_name, last_name, email, password, city, preferences,
    is_active, email_verified, role, failed_login_attempts,
    must_change_password, created_at, updated_at
)
SELECT first_name || ' ' || last_name,
       first_name,
       last_name,
       'recseed.user.' || LPAD(user_no::TEXT, 3, '0') || '@mawjoude.test',
       '$2a$10$nS6vfKrH2yPqZSPYv/Dj.u0YvzE/pS2Y0yp5yL8q2X.fQ7Yly',
       (ARRAY['Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir'])[((user_no - 1) % 6) + 1],
       'dataset=mawjoude_seed_v1;segment=' || segment
           || ';language=' || CASE WHEN is_arabic THEN 'ar' ELSE 'fr' END
           || ';preferences=' || preferences,
       TRUE,
       TRUE,
       'USER',
       0,
       FALSE,
       CURRENT_TIMESTAMP - make_interval(days => ((user_no * 365) / 300)),
       CURRENT_TIMESTAMP
FROM localized
ON CONFLICT (email) DO NOTHING;
