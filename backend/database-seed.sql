-- Script SQL pour initialiser les données de test
-- Exécuter APRÈS avoir crée la base de données

-- Nettoyer les tables existantes (optionnel)
DELETE FROM refresh_tokens WHERE id > 0;
DELETE FROM cart_items WHERE id > 0;
DELETE FROM wishlist_items WHERE id > 0;
DELETE FROM orders WHERE id > 0;
DELETE FROM products WHERE id > 0;
DELETE FROM categories WHERE id > 0;
DELETE FROM users WHERE id > 0;

-- Réinitialiser les séquences
ALTER SEQUENCE users_id_seq RESTART WITH 1;
ALTER SEQUENCE products_id_seq RESTART WITH 1;
ALTER SEQUENCE categories_id_seq RESTART WITH 1;

-- ============================================
-- UTILISATEURS DE TEST
-- ============================================
-- Admin: admin@example.com / password123
-- Hash BCrypt généré: $2a$10$nS6vfKrH2yPqZSPYv/Dj.u0YvzE/pS2Y0yp5yL8q2X.fQ7Yly

INSERT INTO users (first_name, last_name, email, password, role, is_active, created_at, updated_at)
VALUES 
  ('Admin', 'Test', 'admin@example.com', '$2a$10$nS6vfKrH2yPqZSPYv/Dj.u0YvzE/pS2Y0yp5yL8q2X.fQ7Yly', 'ROLE_ADMIN', true, NOW(), NOW()),
  ('Jean', 'Dupont', 'jean@example.com', '$2a$10$nS6vfKrH2yPqZSPYv/Dj.u0YvzE/pS2Y0yp5yL8q2X.fQ7Yly', 'ROLE_USER', true, NOW(), NOW()),
  ('Marie', 'Martin', 'marie@example.com', '$2a$10$nS6vfKrH2yPqZSPYv/Dj.u0YvzE/pS2Y0yp5yL8q2X.fQ7Yly', 'ROLE_USER', true, NOW(), NOW());

-- ============================================
-- CATÉGORIES
-- ============================================
INSERT INTO categories (name, description, icon, is_active, created_at, updated_at)
VALUES 
  ('Électronique', 'Téléphones, ordinateurs, accessoires', '📱', true, NOW(), NOW()),
  ('Mode', 'Vêtements, chaussures, accessoires de mode', '👕', true, NOW(), NOW()),
  ('Maison', 'Décoration, meubles, ustensiles de cuisine', '🏠', true, NOW(), NOW()),
  ('Sport', 'Équipements sportifs, vêtements de sport', '⚽', true, NOW(), NOW()),
  ('Jouets', 'Jouets, jeux de société, loisirs', '🧸', true, NOW(), NOW()),
  ('Livres', 'Livres, magazines, médias numériques', '📚', true, NOW(), NOW());

-- ============================================
-- PRODUITS
-- ============================================
INSERT INTO products (name, description, price, image, category_id, is_available, discount, is_featured, rating, created_at, updated_at)
VALUES 
  -- Électronique
  ('iPhone 15 Pro', 'Dernière génération d''iPhone avec chip A17 Pro', 1299, 'https://via.placeholder.com/300x200?text=iPhone+15+Pro', 1, true, 10, true, 4.8, NOW(), NOW()),
  ('Samsung Galaxy S24', 'Téléphone flagship Samsung avec IA', 999, 'https://via.placeholder.com/300x200?text=Galaxy+S24', 1, true, 15, true, 4.7, NOW(), NOW()),
  ('iPad Air', 'Tablette puissante pour le travail et les loisirs', 699, 'https://via.placeholder.com/300x200?text=iPad+Air', 1, true, 5, true, 4.6, NOW(), NOW()),
  ('AirPods Pro', 'Écouteurs sans fil avec suppression de bruit', 249, 'https://via.placeholder.com/300x200?text=AirPods+Pro', 1, true, 20, true, 4.5, NOW(), NOW()),
  
  -- Mode
  ('T-Shirt Coton Premium', 'T-shirt en coton biologique haute qualité', 29.99, 'https://via.placeholder.com/300x200?text=T-Shirt', 2, true, 0, false, 4.3, NOW(), NOW()),
  ('Jeans Classique', 'Jeans bleu classique confortable', 79.99, 'https://via.placeholder.com/300x200?text=Jeans', 2, true, 25, true, 4.4, NOW(), NOW()),
  ('Robe Élégante', 'Robe noire élégante pour occasions', 149.99, 'https://via.placeholder.com/300x200?text=Robe', 2, true, 30, true, 4.6, NOW(), NOW()),
  
  -- Maison
  ('Canapé 3 Places', 'Canapé confortable en tissu gris', 599, 'https://via.placeholder.com/300x200?text=Canape', 3, true, 10, true, 4.7, NOW(), NOW()),
  ('Table Basse', 'Table basse design moderne', 199, 'https://via.placeholder.com/300x200?text=Table', 3, true, 0, false, 4.2, NOW(), NOW()),
  ('Lampe Moderne', 'Lampe led design pour salon', 89, 'https://via.placeholder.com/300x200?text=Lampe', 3, true, 15, true, 4.5, NOW(), NOW()),
  
  -- Sport
  ('Ballon de Foot', 'Ballon officiel de compétition', 45, 'https://via.placeholder.com/300x200?text=Ballon', 4, true, 20, false, 4.3, NOW(), NOW()),
  ('Raquette Tennis', 'Raquette pro pour joueurs avancés', 189, 'https://via.placeholder.com/300x200?text=Raquette', 4, true, 0, true, 4.6, NOW(), NOW()),
  ('Vélo de Route', 'Vélo léger pour cyclisme routier', 899, 'https://via.placeholder.com/300x200?text=Velo', 4, true, 5, true, 4.7, NOW(), NOW()),
  
  -- Jouets
  ('Lego Classic', 'Ensemble Lego classique créatif', 39.99, 'https://via.placeholder.com/300x200?text=Lego', 5, true, 10, true, 4.8, NOW(), NOW()),
  ('Puzzle 1000 Pièces', 'Puzzle paysage 1000 pièces', 19.99, 'https://via.placeholder.com/300x200?text=Puzzle', 5, true, 0, false, 4.4, NOW(), NOW()),
  
  -- Livres
  ('Roman Bestseller', 'Best-seller français 2024', 19.99, 'https://via.placeholder.com/300x200?text=Roman', 6, true, 15, true, 4.5, NOW(), NOW()),
  ('Livre de Développement Personnel', 'Guide pratique pour réussir', 24.99, 'https://via.placeholder.com/300x200?text=Dev+Perso', 6, true, 20, true, 4.6, NOW(), NOW());

-- ============================================
-- OFFRES ACTIVES
-- ============================================
INSERT INTO offers (title, description, discount, product_category, is_active, start_date, end_date, created_at, updated_at)
VALUES 
  ('Black Friday Early', 'Réductions jusqu''à 50% sur l''électronique', 50, 'Électronique', true, NOW(), NOW() + INTERVAL '30 days', NOW(), NOW()),
  ('Mode d''Été', 'Soldes sur toute la collection mode', 30, 'Mode', true, NOW(), NOW() + INTERVAL '15 days', NOW(), NOW()),
  ('Maison Zen', 'Aménagez votre maison avec 25% de réduction', 25, 'Maison', true, NOW(), NOW() + INTERVAL '20 days', NOW(), NOW());

COMMIT;
