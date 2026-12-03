-- ============================================================
-- CATEGORIES INITIALIZATION SCRIPT
-- Insert toutes les catégories principales et sous-catégories
-- ============================================================

-- TRUNCATE existing data (optional - comment if you want to keep existing data)
-- TRUNCATE TABLE categories CASCADE;

-- ============================================================
-- CATÉGORIES PRINCIPALES
-- ============================================================

INSERT INTO categories (name, slug, is_active, created_at, updated_at) VALUES
('High-Tech', 'high-tech', true, NOW(), NOW()),
('Mode & Accessoires', 'mode-accessoires', true, NOW(), NOW()),
('Maison & Art de Vivre', 'maison-art-de-vivre', true, NOW(), NOW()),
('Beauté & Bien-être', 'beaute-bien-etre', true, NOW(), NOW()),
('Sport & Fitness', 'sport-fitness', true, NOW(), NOW()),
('Jouets & Divertissement', 'jouets-divertissement', true, NOW(), NOW()),
('Automobile', 'automobile-conduite', true, NOW(), NOW()),
('Bébé & Puériculture', 'bebe-puericulture', true, NOW(), NOW());

-- ============================================================
-- SOUS-CATÉGORIES: High-Tech (parent_id = 1)
-- ============================================================
INSERT INTO categories (name, slug, parent_id, is_active, created_at, updated_at) VALUES
('Smartphones', 'smartphones', 1, true, NOW(), NOW()),
('Ordinateurs portables', 'ordinateurs-portables', 1, true, NOW(), NOW()),
('Montres connectées', 'montres-connectees', 1, true, NOW(), NOW()),
('Accessoires téléphone', 'accessoires-telephone', 1, true, NOW(), NOW()),
('Accessoires informatique', 'accessoires-informatique', 1, true, NOW(), NOW()),
('Stockage & mémoire', 'stockage-memoire', 1, true, NOW(), NOW()),
('Imprimantes & scanners', 'imprimantes-scanners', 1, true, NOW(), NOW());

-- ============================================================
-- SOUS-CATÉGORIES: Mode & Accessoires (parent_id = 2)
-- ============================================================
INSERT INTO categories (name, slug, parent_id, is_active, created_at, updated_at) VALUES
('Vêtements Homme', 'vetements-homme', 2, true, NOW(), NOW()),
('Vêtements Femme', 'vetements-femme', 2, true, NOW(), NOW()),
('Vêtements Enfants', 'vetements-enfants', 2, true, NOW(), NOW()),
('Sacs à main', 'sacs-a-main', 2, true, NOW(), NOW()),
('Sacs à dos', 'sacs-a-dos', 2, true, NOW(), NOW()),
('Montres & Bijoux', 'montres-bijoux', 2, true, NOW(), NOW()),
('Chaussures', 'chaussures', 2, true, NOW(), NOW());

-- ============================================================
-- SOUS-CATÉGORIES: Maison & Art de Vivre (parent_id = 3)
-- ============================================================
INSERT INTO categories (name, slug, parent_id, is_active, created_at, updated_at) VALUES
('Meubles & Design', 'meubles-design', 3, true, NOW(), NOW()),
('Décoration intérieure', 'decoration-interieure', 3, true, NOW(), NOW()),
('Luminaires & Éclairage', 'luminaires-eclairage', 3, true, NOW(), NOW()),
('Tapis & Revêtements', 'tapis-revetements', 3, true, NOW(), NOW()),
('Électroménager', 'electromenager', 3, true, NOW(), NOW()),
('Rangements & Organisation', 'rangements-organisation', 3, true, NOW(), NOW());

-- ============================================================
-- SOUS-CATÉGORIES: Beauté & Bien-être (parent_id = 4)
-- ============================================================
INSERT INTO categories (name, slug, parent_id, is_active, created_at, updated_at) VALUES
('Soins du visage', 'soins-du-visage', 4, true, NOW(), NOW()),
('Soins du corps', 'soins-du-corps', 4, true, NOW(), NOW()),
('Soins des cheveux', 'soins-des-cheveux', 4, true, NOW(), NOW()),
('Maquillage', 'maquillage', 4, true, NOW(), NOW()),
('Parfums', 'parfums', 4, true, NOW(), NOW()),
('Soins naturels & bio', 'soins-naturels-bio', 4, true, NOW(), NOW()),
('Hygiène & Soins', 'hygiene-soins', 4, true, NOW(), NOW());

-- ============================================================
-- SOUS-CATÉGORIES: Sport & Fitness (parent_id = 5)
-- ============================================================
INSERT INTO categories (name, slug, parent_id, is_active, created_at, updated_at) VALUES
('Vêtements de sport', 'vetements-de-sport', 5, true, NOW(), NOW()),
('Chaussures de sport', 'chaussures-de-sport', 5, true, NOW(), NOW()),
('Fitness & Musculation', 'fitness-musculation', 5, true, NOW(), NOW()),
('Yoga & Pilates', 'yoga-pilates', 5, true, NOW(), NOW()),
('Accessoires de sport', 'accessoires-de-sport', 5, true, NOW(), NOW()),
('Randonnée & Camping', 'randonnee-camping', 5, true, NOW(), NOW());

-- ============================================================
-- SOUS-CATÉGORIES: Jouets & Divertissement (parent_id = 6)
-- ============================================================
INSERT INTO categories (name, slug, parent_id, is_active, created_at, updated_at) VALUES
('Jeux vidéo', 'jeux-video', 6, true, NOW(), NOW()),
('Consoles de jeux', 'consoles-de-jeux', 6, true, NOW(), NOW()),
('Jeux de société', 'jeux-de-societe', 6, true, NOW(), NOW()),
('Puzzles & Casse-têtes', 'puzzles-casse-tetes', 6, true, NOW(), NOW()),
('Lego & Construction', 'lego-construction', 6, true, NOW(), NOW()),
('Peluches & Jouets doux', 'peluches-jouets-doux', 6, true, NOW(), NOW()),
('Jeux en plein air', 'jeux-en-plein-air', 6, true, NOW(), NOW());

-- ============================================================
-- SOUS-CATÉGORIES: Automobile (parent_id = 7)
-- ============================================================
INSERT INTO categories (name, slug, parent_id, is_active, created_at, updated_at) VALUES
('Accessoires intérieurs', 'accessoires-interieurs', 7, true, NOW(), NOW()),
('Accessoires extérieurs', 'accessoires-exterieurs', 7, true, NOW(), NOW()),
('Entretien & Nettoyage', 'entretien-nettoyage', 7, true, NOW(), NOW()),
('Équipement de sécurité', 'equipement-securite', 7, true, NOW(), NOW()),
('GPS & Navigation', 'gps-navigation', 7, true, NOW(), NOW()),
('Audio & Électronique', 'audio-electronique', 7, true, NOW(), NOW()),
('Pneus & Jantes', 'pneus-jantes', 7, true, NOW(), NOW());

-- ============================================================
-- SOUS-CATÉGORIES: Bébé & Puériculture (parent_id = 8)
-- ============================================================
INSERT INTO categories (name, slug, parent_id, is_active, created_at, updated_at) VALUES
('Couches & Hygiène', 'couches-hygiene', 8, true, NOW(), NOW()),
('Vêtements bébé', 'vetements-bebe', 8, true, NOW(), NOW()),
('Poussettes & Accessoires', 'poussettes-accessoires', 8, true, NOW(), NOW()),
('Puériculture & Soins', 'puericulture-soins', 8, true, NOW(), NOW()),
('Biberons & Alimentation', 'biberons-alimentation', 8, true, NOW(), NOW()),
('Jouets & Éveil', 'jouets-eveil', 8, true, NOW(), NOW());

-- ============================================================
-- RÉSUMÉ
-- ============================================================
-- ✅ 8 catégories principales insérées
-- ✅ 50 sous-catégories insérées
-- ✅ Total: 58 catégories
-- ============================================================
