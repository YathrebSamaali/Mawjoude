-- Seed realistic local data for development and demonstrations.
-- Password for every seeded account: password123

/* Vendor and customer seed data is intentionally disabled.

-- Vendors are inserted only when the email is not already present.
INSERT INTO vendors (
    business_name, email, password, first_name, last_name, contact_name,
    phone_number, address, city, zip_code, country, description,
    logo_url, website_url, tax_id, main_category, store_address,
    store_city, store_phone, commission_rate, total_revenue, total_sales,
    is_active, is_verified, status, verification_date, created_at, updated_at
)
SELECT business_name, email, credentials.password, first_name, last_name, contact_name,
       phone_number, address, city, zip_code, country, description,
       NULL, website_url, tax_id, main_category_copy, store_address,
       store_city, store_phone, commission_rate, total_revenue, total_sales,
       TRUE, TRUE, 'APPROVED', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM (VALUES
    ('Atlas Tech', 'atlas.tech@example.com', 'Nadia', 'Bennani', 'Nadia Bennani', '+212600100101', '12 rue des Orangers', 'Casablanca', '20000', 'Maroc', 'Technologie utile et accessoires fiables pour le quotidien.', 'Electronique', 'https://atlas-tech.example.com', 'MA-TAX-1001', 'Electronique', '12 rue des Orangers', 'Casablanca', '+212522100101', 8.50, 18650.00, 127),
    ('Casa Mobile', 'casa.mobile@example.com', 'Youssef', 'Amrani', 'Youssef Amrani', '+212600100102', '8 boulevard Zerktouni', 'Casablanca', '20100', 'Maroc', 'Smartphones, objets connectes et service apres-vente local.', 'Electronique', 'https://casa-mobile.example.com', 'MA-TAX-1002', 'Electronique', '8 boulevard Zerktouni', 'Casablanca', '+212522100102', 8.00, 24990.00, 98),
    ('Rabat Maison', 'rabat.maison@example.com', 'Salma', 'El Idrissi', 'Salma El Idrissi', '+212600100103', '24 avenue Fal Ould Oumeir', 'Rabat', '10000', 'Maroc', 'Decoration contemporaine et objets pratiques pour la maison.', 'Maison', 'https://rabat-maison.example.com', 'MA-TAX-1003', 'Maison', '24 avenue Fal Ould Oumeir', 'Rabat', '+212537100103', 9.00, 15420.00, 86),
    ('Lumiere Studio', 'lumiere.studio@example.com', 'Imane', 'Alaoui', 'Imane Alaoui', '+212600100104', '5 rue de Fes', 'Rabat', '10020', 'Maroc', 'Lumieres, textiles et petits meubles aux lignes epurees.', 'Maison', 'https://lumiere-studio.example.com', 'MA-TAX-1004', 'Maison', '5 rue de Fes', 'Rabat', '+212537100104', 9.00, 9780.00, 54),
    ('Mode Medina', 'mode.medina@example.com', 'Khadija', 'Tazi', 'Khadija Tazi', '+212600100105', '31 derb Moulay Cherif', 'Marrakech', '40000', 'Maroc', 'Mode responsable inspiree par les couleurs du Maroc.', 'Mode', 'https://mode-medina.example.com', 'MA-TAX-1005', 'Mode', '31 derb Moulay Cherif', 'Marrakech', '+212524100105', 10.00, 13250.00, 143),
    ('Coton & Lin', 'coton.lin@example.com', 'Omar', 'Berrada', 'Omar Berrada', '+212600100106', '17 rue Tariq Ibn Ziad', 'Tanger', '90000', 'Maroc', 'Vetements essentiels, confortables et fabriques en petites series.', 'Mode', 'https://coton-lin.example.com', 'MA-TAX-1006', 'Mode', '17 rue Tariq Ibn Ziad', 'Tanger', '+212539100106', 9.50, 11200.00, 118),
    ('Nomad Sport', 'nomad.sport@example.com', 'Mehdi', 'Kabbaj', 'Mehdi Kabbaj', '+212600100107', '9 rue Ibn Sina', 'Marrakech', '40010', 'Maroc', 'Equipement pour courir, randonner et bouger en plein air.', 'Sport', 'https://nomad-sport.example.com', 'MA-TAX-1007', 'Sport', '9 rue Ibn Sina', 'Marrakech', '+212524100107', 8.50, 20210.00, 164),
    ('Ocean Outdoor', 'ocean.outdoor@example.com', 'Aya', 'Chakir', 'Aya Chakir', '+212600100108', '44 corniche Malabata', 'Tanger', '90000', 'Maroc', 'Accessoires outdoor selectionnes pour les week-ends actifs.', 'Sport', 'https://ocean-outdoor.example.com', 'MA-TAX-1008', 'Sport', '44 corniche Malabata', 'Tanger', '+212539100108', 8.50, 8450.00, 72),
    ('Petit Monde', 'petit.monde@example.com', 'Sara', 'Naciri', 'Sara Naciri', '+212600100109', '6 rue de la Liberte', 'Fes', '30000', 'Maroc', 'Jeux creatifs et cadeaux durables pour les enfants.', 'Jouets', 'https://petit-monde.example.com', 'MA-TAX-1009', 'Jouets', '6 rue de la Liberte', 'Fes', '+212535100109', 10.00, 11680.00, 132),
    ('Lire Maroc', 'lire.maroc@example.com', 'Hamza', 'Fassi', 'Hamza Fassi', '+212600100110', '19 avenue Hassan II', 'Fes', '30050', 'Maroc', 'Livres, papeterie et idees cadeaux pour apprendre chaque jour.', 'Livres', 'https://lire-maroc.example.com', 'MA-TAX-1010', 'Livres', '19 avenue Hassan II', 'Fes', '+212535100110', 7.50, 7630.00, 201),
    ('Green Pantry', 'green.pantry@example.com', 'Meryem', 'Rami', 'Meryem Rami', '+212600100111', '3 rue Abou Bakr', 'Agadir', '80000', 'Maroc', 'Produits du quotidien et epicerie fine issus de producteurs locaux.', 'Alimentation', 'https://green-pantry.example.com', 'MA-TAX-1011', 'Alimentation', '3 rue Abou Bakr', 'Agadir', '+212528100111', 7.00, 18900.00, 227),
    ('Atelier Nomade', 'atelier.nomade@example.com', 'Rachid', 'Ouazzani', 'Rachid Ouazzani', '+212600100112', '27 rue des Artisans', 'Essaouira', '44000', 'Maroc', 'Objets artisanaux et accessoires fabriques avec soin.', 'Artisanat', 'https://atelier-nomade.example.com', 'MA-TAX-1012', 'Artisanat', '27 rue des Artisans', 'Essaouira', '+212524100112', 9.50, 6540.00, 61)
) AS vendors(
    business_name, email, first_name, last_name, contact_name, phone_number,
    address, city, zip_code, country, description, main_category, website_url,
    tax_id, main_category_copy, store_address, store_city, store_phone,
    commission_rate, total_revenue, total_sales
)
CROSS JOIN (VALUES ('$2a$10$nS6vfKrH2yPqZSPYv/Dj.u0YvzE/pS2Y0yp5yL8q2X.fQ7Yly')) AS credentials(password)
WHERE NOT EXISTS (SELECT 1 FROM vendors existing WHERE existing.email = vendors.email);

-- The shared development password hash is BCrypt(password123).
INSERT INTO users (
    name, first_name, last_name, email, password, phone_number, address,
    city, zip_code, preferences, is_active, email_verified, role,
    failed_login_attempts, must_change_password, created_at, updated_at
)
SELECT first_name || ' ' || last_name, first_name, last_name, email, password,
       phone_number, address, city, zip_code, preferences, TRUE, TRUE, 'USER',
       0, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM (VALUES
    ('Amine', 'Tazi', 'amine.tazi@example.com', '+212611200001', '18 rue Ghandi', 'Casablanca', '20010', 'electronique, sport'),
    ('Nour', 'Bennani', 'nour.bennani@example.com', '+212611200002', '4 avenue Atlas', 'Rabat', '10030', 'maison, decoration'),
    ('Yassine', 'Alaoui', 'yassine.alaoui@example.com', '+212611200003', '22 rue de la Poste', 'Marrakech', '40020', 'mode, sport'),
    ('Aya', 'Fassi', 'aya.fassi@example.com', '+212611200004', '7 rue de Fes', 'Fes', '30020', 'livres, jouets'),
    ('Adam', 'El Mansouri', 'adam.elmansouri@example.com', '+212611200005', '10 boulevard Anfa', 'Casablanca', '20200', 'electronique'),
    ('Lina', 'Chakir', 'lina.chakir@example.com', '+212611200006', '16 rue des Ecoles', 'Tanger', '90010', 'mode, maison'),
    ('Sami', 'Rami', 'sami.rami@example.com', '+212611200007', '2 rue Souss', 'Agadir', '80010', 'sport, alimentation'),
    ('Maya', 'Naciri', 'maya.naciri@example.com', '+212611200008', '11 rue Ibn Khaldoun', 'Rabat', '10040', 'jouets, livres'),
    ('Othmane', 'Berrada', 'othmane.berrada@example.com', '+212611200009', '9 rue de la Plage', 'Essaouira', '44010', 'artisanat, maison'),
    ('Salma', 'Kabbaj', 'salma.kabbaj@example.com', '+212611200010', '33 avenue Mohammed V', 'Marrakech', '40030', 'mode, sport'),
    ('Ilyas', 'Amrani', 'ilyas.amrani@example.com', '+212611200011', '5 rue des Palmiers', 'Casablanca', '20300', 'electronique'),
    ('Hiba', 'Ouazzani', 'hiba.ouazzani@example.com', '+212611200012', '14 rue des Artisans', 'Essaouira', '44020', 'artisanat'),
    ('Mehdi', 'Tazi', 'mehdi.tazi@example.com', '+212611200013', '8 rue Al Qods', 'Fes', '30030', 'livres'),
    ('Sara', 'Idrissi', 'sara.idrissi@example.com', '+212611200014', '21 avenue Fal Ould Oumeir', 'Rabat', '10050', 'maison'),
    ('Younes', 'Chakir', 'younes.chakir@example.com', '+212611200015', '6 rue de la Liberte', 'Tanger', '90020', 'sport'),
    ('Meryem', 'Bennani', 'meryem.bennani@example.com', '+212611200016', '15 rue des Orangers', 'Agadir', '80020', 'alimentation'),
    ('Rayan', 'Alaoui', 'rayan.alaoui@example.com', '+212611200017', '28 rue Ghandi', 'Casablanca', '20020', 'electronique, jeux'),
    ('Imane', 'Fassi', 'imane.fassi@example.com', '+212611200018', '3 rue Tariq Ibn Ziad', 'Fes', '30040', 'livres, mode'),
    ('Karim', 'Rami', 'karim.rami@example.com', '+212611200019', '12 rue Souss', 'Agadir', '80030', 'maison, alimentation'),
    ('Malak', 'Naciri', 'malak.naciri@example.com', '+212611200020', '19 rue des Ecoles', 'Marrakech', '40040', 'jouets'),
    ('Zakaria', 'El Idrissi', 'zakaria.idrissi@example.com', '+212611200021', '7 avenue Hassan II', 'Rabat', '10060', 'electronique'),
    ('Nadia', 'Berrada', 'nadia.berrada@example.com', '+212611200022', '25 rue de Fes', 'Tanger', '90030', 'mode'),
    ('Anas', 'Kabbaj', 'anas.kabbaj@example.com', '+212611200023', '4 rue Ibn Sina', 'Marrakech', '40050', 'sport'),
    ('Wiam', 'Ouazzani', 'wiam.ouazzani@example.com', '+212611200024', '30 rue des Artisans', 'Essaouira', '44030', 'artisanat'),
    ('Hassan', 'Amrani', 'hassan.amrani@example.com', '+212611200025', '17 boulevard Zerktouni', 'Casablanca', '20110', 'electronique'),
    ('Rim', 'Tazi', 'rim.tazi@example.com', '+212611200026', '9 avenue Atlas', 'Rabat', '10070', 'maison, livres'),
    ('Ayoub', 'Fassi', 'ayoub.fassi@example.com', '+212611200027', '13 rue de la Poste', 'Fes', '30060', 'livres'),
    ('Chaimae', 'Chakir', 'chaimae.chakir@example.com', '+212611200028', '23 rue Malabata', 'Tanger', '90040', 'sport, mode'),
    ('Sofiane', 'Bennani', 'sofiane.bennani@example.com', '+212611200029', '6 boulevard Anfa', 'Casablanca', '20210', 'electronique'),
    ('Kenza', 'Rami', 'kenza.rami@example.com', '+212611200030', '10 rue Abou Bakr', 'Agadir', '80040', 'alimentation'),
    ('Bilal', 'Alaoui', 'bilal.alaoui@example.com', '+212611200031', '20 rue Ibn Khaldoun', 'Rabat', '10080', 'maison'),
    ('Hajar', 'Naciri', 'hajar.naciri@example.com', '+212611200032', '5 rue de la Liberte', 'Marrakech', '40060', 'jouets, livres'),
    ('Tarik', 'El Mansouri', 'tarik.elmansouri@example.com', '+212611200033', '8 rue des Palmiers', 'Casablanca', '20310', 'electronique'),
    ('Houda', 'Idrissi', 'houda.idrissi@example.com', '+212611200034', '18 avenue Mohammed V', 'Fes', '30070', 'mode, maison'),
    ('Reda', 'Berrada', 'reda.berrada@example.com', '+212611200035', '2 rue de la Plage', 'Essaouira', '44040', 'artisanat'),
    ('Dounia', 'Kabbaj', 'dounia.kabbaj@example.com', '+212611200036', '11 rue Al Qods', 'Marrakech', '40070', 'sport'),
    ('Ismail', 'Ouazzani', 'ismail.ouazzani@example.com', '+212611200037', '16 rue des Artisans', 'Essaouira', '44050', 'artisanat, maison'),
    ('Asmae', 'Amrani', 'asmae.amrani@example.com', '+212611200038', '27 avenue Zerktouni', 'Casablanca', '20120', 'electronique'),
    ('Soufiane', 'Fassi', 'soufiane.fassi@example.com', '+212611200039', '1 rue de Fes', 'Fes', '30080', 'livres'),
    ('Ghita', 'Bennani', 'ghita.bennani@example.com', '+212611200040', '9 rue des Orangers', 'Agadir', '80050', 'alimentation, mode')
) AS customers(first_name, last_name, email, phone_number, address, city, zip_code, preferences)
CROSS JOIN (VALUES ('$2a$10$nS6vfKrH2yPqZSPYv/Dj.u0YvzE/pS2Y0yp5yL8q2X.fQ7Yly')) AS credentials(password)
WHERE NOT EXISTS (SELECT 1 FROM users existing WHERE existing.email = customers.email);

*/

-- Product catalog with realistic stock and prices.
INSERT INTO products (
    name, brand, price, description, category, slug, sku, short_description,
    stock, reserved_stock, min_stock, max_stock, thumbnail_url, rating_avg,
    rating_count, popularity_score, is_available, created_at, updated_at, vendor_id
)
SELECT product_name, brand, price, catalog.description, category, slug, sku,
       short_description, stock, 0, 5, 200, image_url, rating_avg,
       rating_count, popularity_score, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
       vendors.id
FROM (VALUES
    ('Atlas Tech','Wireless Noise-Cancelling Headphones','SoundPeak',129.90,'Casque confortable avec reduction de bruit et autonomie de 35 heures.','Electronique','soundpeak-headphones','AT-1001','Son immersif pour le travail et les voyages.',84,4.7,38,92,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e'),
    ('Atlas Tech','Chargeur USB-C 65W','Voltix',39.90,'Chargeur compact compatible ordinateurs, tablettes et smartphones.','Electronique','voltix-usbc-65w','AT-1002','Une charge rapide pour tous vos appareils.',126,4.6,51,78,'https://images.unsplash.com/photo-1583863788434-e58a36330cf0'),
    ('Atlas Tech','Clavier Mecanique Compact','KeyForge',79.00,'Clavier mecanique silencieux avec retroeclairage et connexion sans fil.','Electronique','keyforge-clavier-compact','AT-1003','Precision et confort au quotidien.',63,4.5,27,66,'https://images.unsplash.com/photo-1587829741301-dc798b83add3'),
    ('Atlas Tech','Webcam Full HD','VisionPro',54.90,'Webcam 1080p avec micro stereo pour appels video nets.','Electronique','visionpro-webcam-full-hd','AT-1004','Des reunions claires depuis la maison.',91,4.4,19,61,'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04'),
    ('Casa Mobile','Smartphone Nova X','Nova',449.00,'Smartphone 5G avec ecran OLED et appareil photo haute definition.','Electronique','nova-x-smartphone','CM-1001','La performance 5G au meilleur rapport qualite-prix.',42,4.6,64,95,'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9'),
    ('Casa Mobile','Tablette Nova Pad 11','Nova',289.00,'Tablette legere pour le streaming, la lecture et les etudes.','Electronique','nova-pad-11','CM-1002','Un grand ecran pour toute la famille.',57,4.5,32,72,'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0'),
    ('Casa Mobile','Montre Connectee Pulse','Pulse',119.00,'Suivi du sommeil, activite sportive et notifications au poignet.','Electronique','pulse-smartwatch','CM-1003','Votre activite toujours a portee de main.',75,4.3,24,58,'https://images.unsplash.com/photo-1523275335684-37898b6baf30'),
    ('Casa Mobile','Ecouteurs AirBeat','AirBeat',69.90,'Ecouteurs true wireless avec boitier de recharge compact.','Electronique','airbeat-ecouteurs','CM-1004','Un son libre et une autonomie de 24 heures.',103,4.4,46,84,'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1'),
    ('Rabat Maison','Lampe Nomad','Lumiere',49.90,'Lampe de table en metal mat avec trois intensites reglables.','Maison','lampe-nomad','RM-1001','Une lumiere douce pour vos soirees.',38,4.6,29,57,'https://images.unsplash.com/photo-1507473885765-e6ed057f782c'),
    ('Rabat Maison','Coussin Berbere','Rabat Maison',29.00,'Coussin tisse a la main, motif geometrique et housse lavable.','Maison','coussin-berbere','RM-1002','Une touche chaleureuse dans chaque piece.',71,4.8,35,80,'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2'),
    ('Rabat Maison','Table Basse Oslo','Nordik',249.00,'Table basse en bois clair avec rangement discret.','Maison','table-basse-oslo','RM-1003','Le design scandinave qui dure.',18,4.7,18,49,'https://images.unsplash.com/photo-1532372320572-cda25653a26d'),
    ('Rabat Maison','Set de Vaisselle Terra','Terra',89.00,'Set de 18 pieces en ceramique emaillee, compatible lave-vaisselle.','Maison','vaisselle-terra-18-pieces','RM-1004','Des repas simples, servis avec style.',44,4.5,22,63,'https://images.unsplash.com/photo-1603199506016-b9a594b593c0'),
    ('Lumiere Studio','Miroir Arco','Lumiere',139.00,'Miroir mural arrondi avec cadre en bois naturel.','Maison','miroir-arco','LS-1001','Agrandissez la lumiere de votre interieur.',26,4.7,17,42,'https://images.unsplash.com/photo-1618220179428-22790b461013'),
    ('Lumiere Studio','Plaid Doux','Lumiere',59.90,'Plaid moelleux en coton recycle, 130 x 170 cm.','Maison','plaid-doux-coton','LS-1002','Le confort des matins tranquilles.',58,4.6,31,70,'https://images.unsplash.com/photo-1580301762395-21ce6c1d2ed4'),
    ('Lumiere Studio','Vase Sable','Lumiere',34.90,'Vase en ceramique artisanale aux tons naturels.','Maison','vase-sable','LS-1003','Un objet simple qui attire le regard.',83,4.4,14,52,'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c'),
    ('Lumiere Studio','Etagere Linea','Nordik',119.00,'Etagere murale minimaliste en chene clair.','Maison','etagere-linea','LS-1004','Exposez vos objets preferes.',33,4.5,18,48,'https://images.unsplash.com/photo-1594620302200-9a762244a156'),
    ('Mode Medina','Chemise Lin Sirocco','Medina',69.00,'Chemise unisexe en lin leger, coupe droite et respirante.','Mode','chemise-lin-sirocco','MM-1001','Elegante, legere, facile a porter.',47,4.7,42,73,'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf'),
    ('Mode Medina','Robe Safran','Medina',119.00,'Robe longue fluide inspiree des couleurs de Marrakech.','Mode','robe-safran','MM-1002','Une silhouette lumineuse pour les beaux jours.',29,4.8,38,77,'https://images.unsplash.com/photo-1496747611176-843222e1e57c'),
    ('Mode Medina','Sac Cuir Atlas','Atlas Leather',149.00,'Sac a main en cuir souple avec bandouliere amovible.','Mode','sac-cuir-atlas','MM-1003','Un compagnon durable au quotidien.',21,4.6,27,61,'https://images.unsplash.com/photo-1548036328-c9fa89d128fa'),
    ('Mode Medina','Foulard Ocre','Medina',29.90,'Foulard en coton doux aux motifs inspires des zelliges.','Mode','foulard-ocre','MM-1004','La couleur juste pour finir une tenue.',88,4.5,18,56,'https://images.unsplash.com/photo-1601924994987-69e26d50dc26'),
    ('Coton & Lin','T-shirt Essential','Coton & Lin',24.90,'T-shirt en coton biologique, coupe confortable et col renforce.','Mode','tshirt-essential-coton','CL-1001','Le basique que vous porterez souvent.',112,4.6,55,84,'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab'),
    ('Coton & Lin','Jean Droit Indigo','Coton & Lin',79.00,'Jean droit en denim recycle avec finition indigo profonde.','Mode','jean-droit-indigo','CL-1002','Une coupe classique pour longtemps.',64,4.4,41,74,'https://images.unsplash.com/photo-1542272604-787c3835535d'),
    ('Coton & Lin','Pull Maille Fine','Coton & Lin',54.90,'Pull leger en maille de coton pour la mi-saison.','Mode','pull-maille-fine','CL-1003','Chaleur legere et style discret.',39,4.5,24,65,'https://images.unsplash.com/photo-1576566588028-4147f3842f27'),
    ('Coton & Lin','Baskets Urbaines','Coton & Lin',89.90,'Baskets minimalistes en toile avec semelle souple.','Mode','baskets-urbaines','CL-1004','Confortables de la ville au week-end.',52,4.3,37,68,'https://images.unsplash.com/photo-1542291026-7eec264c27ff'),
    ('Nomad Sport','Chaussures Trail Horizon','Nomad',129.00,'Chaussures de trail avec accroche renforcee et amorti reactif.','Sport','chaussures-trail-horizon','NS-1001','Partez plus loin, sur tous les chemins.',35,4.8,46,89,'https://images.unsplash.com/photo-1551698618-1dfe5d97d256'),
    ('Nomad Sport','Sac Randonnee 25L','Nomad',79.90,'Sac leger avec dos ventile et compartiment hydration.','Sport','sac-randonnee-25l','NS-1002','Tout le necessaire sans vous alourdir.',43,4.7,32,74,'https://images.unsplash.com/photo-1553062407-98eeb64c6a62'),
    ('Nomad Sport','Tapis Yoga Flow','Nomad',39.90,'Tapis antiderapant de 6 mm avec sangle de transport.','Sport','tapis-yoga-flow','NS-1003','Une base stable pour chaque seance.',81,4.6,29,63,'https://images.unsplash.com/photo-1592432678016-e910b452f9a2'),
    ('Nomad Sport','Gourde Inox 750ml','Nomad',24.90,'Gourde isotherme en acier inoxydable, sans BPA.','Sport','gourde-inox-750','NS-1004','Restez hydrate pendant vos efforts.',96,4.7,21,57,'https://images.unsplash.com/photo-1602143407151-7111542de6e8'),
    ('Ocean Outdoor','Veste Coupe-Vent','Ocean Outdoor',99.00,'Veste legere et impermeable pour les sorties en bord de mer.','Sport','veste-coupe-vent','OO-1001','Protection legere quand le temps change.',28,4.5,19,62,'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f'),
    ('Ocean Outdoor','Lampe Frontale Trek','Ocean Outdoor',34.90,'Lampe frontale rechargeable avec trois modes de luminosite.','Sport','lampe-frontale-trek','OO-1002','Gardez le cap apres le coucher du soleil.',69,4.4,23,51,'https://images.unsplash.com/photo-1511497584788-876760111969'),
    ('Ocean Outdoor','Serviette Microfibre','Ocean Outdoor',22.00,'Serviette ultra-compacte qui seche rapidement.','Sport','serviette-microfibre','OO-1003','Legere dans le sac, pratique partout.',74,4.3,16,48,'https://images.unsplash.com/photo-1600353062240-2d5e5d8a2c6a'),
    ('Ocean Outdoor','Baton Randonnée','Ocean Outdoor',44.90,'Paire de batons telescopiques en aluminium avec poignées liege.','Sport','batons-randonnee','OO-1004','Plus de confiance dans les descentes.',31,4.6,14,58,'https://images.unsplash.com/photo-1551632811-561732d1e306'),
    ('Petit Monde','Jeu de Construction Bois','Petit Monde',36.90,'120 pieces en bois naturel pour construire librement.','Jouets','jeu-construction-bois','PM-1001','Construire, inventer, recommencer.',67,4.8,52,77,'https://images.unsplash.com/photo-1594784051627-7c4c6a2b6f5b'),
    ('Petit Monde','Puzzle Animaux du Monde','Petit Monde',18.90,'Puzzle de 100 pieces illustre avec des animaux colores.','Jouets','puzzle-animaux-monde','PM-1002','Un moment calme pour les petits curieux.',92,4.7,34,63,'https://images.unsplash.com/photo-1606503153255-59d8b8b3b3d3'),
    ('Petit Monde','Kit Sciences Junior','Curio',29.90,'Experiences simples et expliquees pour decouvrir la nature.','Jouets','kit-sciences-junior','PM-1003','La curiosite devient une aventure.',48,4.6,27,71,'https://images.unsplash.com/photo-1532094349884-543bc11b234d'),
    ('Petit Monde','Peluches Compagnons','Petit Monde',21.90,'Petite peluche douce fabriquee avec du coton recycle.','Jouets','peluche-compagnons','PM-1004','Un compagnon doux pour les grandes histoires.',75,4.8,41,69,'https://images.unsplash.com/photo-1559454403-b8fb88521f11'),
    ('Lire Maroc','Roman Les Jardins Bleus','Lire Maroc',18.90,'Roman contemporain sur une famille et ses voyages entre deux rives.','Livres','roman-jardins-bleus','LM-1001','Une histoire solaire et sensible.',84,4.7,63,88,'https://images.unsplash.com/photo-1544947950-fa07a98d237f'),
    ('Lire Maroc','Carnet Aquarelle','Lire Maroc',12.50,'Carnet 120 pages avec papier epais pour croquis et aquarelle.','Livres','carnet-aquarelle','LM-1002','Pour noter les idees qui arrivent.',139,4.6,29,59,'https://images.unsplash.com/photo-1517842645767-c639042777db'),
    ('Lire Maroc','Guide Cuisine du Sud','Lire Maroc',24.90,'Recettes familiales et techniques simples autour des produits du Sud.','Livres','guide-cuisine-du-sud','LM-1003','Des recettes genereuses a partager.',57,4.8,44,76,'https://images.unsplash.com/photo-1544947950-fa07a98d237f'),
    ('Lire Maroc','Agenda 2026 Minimal','Papier Libre',16.90,'Agenda hebdomadaire avec pages de notes et suivi des habitudes.','Livres','agenda-2026-minimal','LM-1004','Organisez vos projets avec clarte.',103,4.5,22,54,'https://images.unsplash.com/photo-1506784983877-45594efa4cbe'),
    ('Green Pantry','Miel des Montagnes 500g','Green Pantry',11.90,'Miel pur recolte en petite production dans le Haut Atlas.','Alimentation','miel-montagnes-500g','GP-1001','Doux, floral et directement du producteur.',62,4.9,48,93,'https://images.unsplash.com/photo-1587049352846-4a222e784d38'),
    ('Green Pantry','Huile d Olive Bio 750ml','Green Pantry',14.90,'Huile d olive extra vierge issue de vergers familiaux.','Alimentation','huile-olive-bio-750','GP-1002','Le gout franc des oliviers marocains.',77,4.8,56,90,'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5'),
    ('Green Pantry','The Vert Menthe','Green Pantry',8.90,'The vert et menthe seche pour une pause parfumee.','Alimentation','the-vert-menthe','GP-1003','Une infusion fraiche a tout moment.',128,4.7,33,68,'https://images.unsplash.com/photo-1544787219-7f47ccb76574'),
    ('Green Pantry','Coffret Dattes Deglet','Green Pantry',9.90,'Dattes moelleuses selectionnees et presentees dans un coffret cadeau.','Alimentation','coffret-dattes-deglet','GP-1004','Un cadeau simple et naturellement sucre.',91,4.8,39,73,'https://images.unsplash.com/photo-1597528662465-55ece5734101'),
    ('Atelier Nomade','Panier Tresse Safi','Atelier Nomade',49.00,'Panier tresse a la main en fibres naturelles, chaque piece est unique.','Artisanat','panier-tresse-safi','AN-1001','Le rangement devient une piece de caractere.',24,4.9,31,83,'https://images.unsplash.com/photo-1590874103328-eac38a683ce7'),
    ('Atelier Nomade','Ceramique Atlas','Atelier Nomade',39.90,'Bol en ceramique emaillee inspire des paysages de l Atlas.','Artisanat','ceramique-atlas','AN-1002','Une piece utile, faconnee avec patience.',46,4.8,28,65,'https://images.unsplash.com/photo-1610701596007-11502861dcfa'),
    ('Atelier Nomade','Bougie Cedre','Atelier Nomade',22.90,'Bougie artisanale au parfum de cedre et de fleur d oranger.','Artisanat','bougie-cedre','AN-1003','Une ambiance chaleureuse en quelques minutes.',73,4.7,36,59,'https://images.unsplash.com/photo-1603006905003-be475563bc59'),
    ('Atelier Nomade','Trousse Cuir Naturel','Atelier Nomade',34.90,'Trousse compacte en cuir naturel pour les petits essentiels.','Artisanat','trousse-cuir-naturel','AN-1004','Un accessoire durable qui se patine joliment.',38,4.6,17,47,'https://images.unsplash.com/photo-1590874103328-eac38a683ce7')
) AS catalog(vendor_name, product_name, brand, price, description, category, slug, sku, short_description, stock, rating_avg, rating_count, popularity_score, image_url)
LEFT JOIN vendors ON vendors.business_name = catalog.vendor_name
WHERE NOT EXISTS (SELECT 1 FROM products existing WHERE existing.sku = catalog.sku);