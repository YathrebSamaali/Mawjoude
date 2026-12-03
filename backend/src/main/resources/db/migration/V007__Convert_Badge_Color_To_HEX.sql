-- Convert badge_color from Tailwind gradient classes to HEX colors
-- This migration aligns backend color format with frontend badgeConfig.js

UPDATE products SET badge_color = '#00B894' WHERE badge = 'Nouveau';
UPDATE products SET badge_color = '#FDCB6E' WHERE badge = 'Populaire';
UPDATE products SET badge_color = '#4A90D9' WHERE badge = 'Meilleure vente';
UPDATE products SET badge_color = '#1A2B4C' WHERE badge = 'Exclusivité';
UPDATE products SET badge_color = '#0F172A' WHERE badge = 'Nouvelle collection';
UPDATE products SET badge_color = '#FF6B6B' WHERE badge LIKE '%Promotion%' OR badge LIKE '%Remise%' OR badge LIKE '%-%';
UPDATE products SET badge_color = '#64748B' WHERE badge = 'Aucun' OR badge IS NULL OR badge = '';
