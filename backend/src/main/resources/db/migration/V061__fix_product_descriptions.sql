-- Normalize category naming and clamp average ratings before enriching product descriptions.
UPDATE products
SET category = CASE
    WHEN lower(trim(category)) IN ('beaute', 'beauté', 'beauté', 'beaute-bien-etre') THEN 'Beauté'
    WHEN lower(trim(category)) IN ('mode', 'fashion') THEN 'Mode'
    WHEN lower(trim(category)) IN ('electronique', 'electronics') THEN 'Electronique'
    WHEN lower(trim(category)) IN ('maison', 'home') THEN 'Maison'
    WHEN lower(trim(category)) IN ('jardin', 'garden') THEN 'Jardin'
    WHEN lower(trim(category)) IN ('beaute', 'beauty') THEN 'Beauté'
    ELSE trim(category)
END
WHERE category IS NOT NULL;

UPDATE products
SET rating_avg = CASE
    WHEN rating_avg IS NULL THEN NULL
    WHEN rating_avg < 0 THEN 0
    WHEN rating_avg > 5 THEN 5
    ELSE rating_avg
END
WHERE rating_avg IS NOT NULL;

UPDATE products
SET
    name = CASE
        WHEN category = 'Mode' THEN
            (ARRAY[
                'Robe Fluide Safran', 'Chemise Lin Sirocco', 'Sac Cuir Atlas',
                'Veste Coton Médina', 'Pantalon Droit Indigo', 'Pull Maille Fine',
                'Baskets Urbaines', 'Foulard Soie Ocre', 'Ceinture Cuir Tanne',
                'Sandales Marrakech', 'Trench Léger Sahara', 'Blouse Vichy Doux',
                'Jean Slim Brut', 'Cardigan Alpaga', 'Jupe Plissée Émeraude'
            ])[1 + (id % 15)] || ' ' || LPAD((id % 1000)::text, 3, '0')
        WHEN category = 'Electronique' THEN
            (ARRAY[
                'Casque Audio Echo', 'Smartwatch Urbain', 'Enceinte Bluetooth Sirocco',
                'Tablette Pixel Atlas', 'Clavier Mécanique Noir', 'Chargeur USB-C Natal',
                'Lampe LED Studio', 'Mini Projecteur Echo', 'Mouse Gamer Drift',
                'Drone Aerial Pro', 'Webcam 4K Noura', 'Haut-Parleur Capsule',
                'Lecteur Audio Pocket', 'Support Dock Fusion', 'Souris Sans Fil Iris'
            ])[1 + (id % 15)] || ' ' || LPAD((id % 1000)::text, 3, '0')
        WHEN category = 'Maison' THEN
            (ARRAY[
                'Vase Ceramique Atlas', 'Lanterne Bois Sahara', 'Table Basse Cuir',
                'Linge De Lit Lin', 'Lampe Papier Ocre', 'Coussins Velours Aïn',
                'Bassin Bistro Luna', 'Bougie Ambre Dune', 'Miroir Fer Forgé',
                'Tapis Woven Saffron', 'Porte Serviettes Quartz', 'Cache Pot Terre',
                'Séchoir Étagère Sable', 'Cadre Photo Brassard', 'Panier Tressé Sol'
            ])[1 + (id % 15)] || ' ' || LPAD((id % 1000)::text, 3, '0')
        WHEN category = 'Jardin' THEN
            (ARRAY[
                'Pots Céramique Jardin', 'Tuteur Bois Médina', 'Arrosoir Acier Zinc',
                'Graine Herbs Atlas', 'Outil Taille Jardin', 'Bassin Solstice',
                'Serrure Boîte Verte', 'Lanterne Jardin Ocre', 'Support Pot Terre',
                'Tapis Herbe Sable', 'Set Graines Soleil', 'Coffret Plantation',
                'Paillis Naturel Lune', 'Mousseurs Jardin', 'Plante Suspendue Sirocco'
            ])[1 + (id % 15)] || ' ' || LPAD((id % 1000)::text, 3, '0')
        WHEN category = 'Beauté' THEN
            (ARRAY[
                'Soin Visage Botanique', 'Huile Corps Argan', 'Crème Nourrissante Saffron',
                'Masque Minceur Jardin', 'Baume Lèvres Rose', 'Serum Vitamine C',
                'Gommage Miel Ambre', 'Huile Cheveux Lumière', 'Demaquillant Béni',
                'Sérum Aube Hydratant', 'Savon Naturel Atlas', 'Parfum Floral Doux',
                'Lotion Tonique Amande', 'Exfoliant Floral Sable', 'Crème Main Bio'
            ])[1 + (id % 15)] || ' ' || LPAD((id % 1000)::text, 3, '0')
        WHEN category = 'Sport' THEN
            (ARRAY[
                'Sac Sport Rando', 'T-shirt Performance Noir', 'Bottle Isolante Atlas',
                'Chaussure Course Sable', 'Short Cycliste Vitesse', 'Bandeau Yoga Iris',
                'Haltère Kinetic', 'Tapis Yoga Coton', 'Pantalon Trek Mistral',
                'Gilet Courant Orange', 'Raquette de Beach', 'Chaussettes Sport Elite',
                'Mousqueton Trail', 'Veste Running Hiver', 'Bouteille Aqua Flex'
            ])[1 + (id % 15)] || ' ' || LPAD((id % 1000)::text, 3, '0')
        WHEN category = 'Jouets' THEN
            (ARRAY[
                'Poupée Coton Soleil', 'Puzzle Bois Safari', 'Voiture Rallye Turbo',
                'Peluche Panda Plume', 'Dôme Construire', 'Train Junior Atlas',
                'Pistolet Aqua Glow', 'Château Magique', 'Cube Sensoriel Soft',
                'Jeu de Mémoire Sand', 'Puzzle 3D Ocre', 'Sculpture Créative',
                'Robot Éducatif Néo', 'Socle Lego Nature', 'Balle Lumière Enfant'
            ])[1 + (id % 15)] || ' ' || LPAD((id % 1000)::text, 3, '0')
        WHEN category = 'Livres' THEN
            (ARRAY[
                'Roman Marocain Lumière', 'Guide Voyage Atlas', 'Manuel Cuisine Marrakech',
                'Essai Économie Créative', 'Livre Enfant Histoire', 'Journal de Bord',
                'Anthologie Poésie', 'Guide Entrepreneuriat', 'Roman Noir Sable',
                'Cahier Culture Vivante', 'Littérature Terry', 'Mémoires de Medina',
                'Cuisine du Sud', 'Atlas de Design', 'Bouquin Histoire Dune'
            ])[1 + (id % 15)] || ' ' || LPAD((id % 1000)::text, 3, '0')
        WHEN category = 'Alimentation' THEN
            (ARRAY[
                'Huile d''Olive Sidi', 'Figue Séchée Atlas', 'Miel Fleur d''Oranger',
                'Épices Ras El Hanout', 'Poudre Harissa', 'Amandes Grillées Bio',
                'Thé Vert Menthe', 'Biscuit Amande Saffron', 'Confiture Abricot',
                'Céréales Granola', 'Olives Nera', 'Pâte de Couscous',
                'Prune Séchée Dunes', 'Eau Minérale Atlas', 'Mélange Épices Rouge'
            ])[1 + (id % 15)] || ' ' || LPAD((id % 1000)::text, 3, '0')
        WHEN category = 'Artisanat' THEN
            (ARRAY[
                'Poterie Céramique Zellige', 'Sac Tissé Marrakech', 'Lampion Fer Forgé',
                'Plaque Céramique Saffron', 'Tableau Textile Atlas', 'Boîte Bois Noura',
                'Nappe Tissée Terre', 'Coffret Cuir Artisan', 'Panier Rattan Medina',
                'Poupée Artisanale Oasis', 'Miroir Céramique Etiquette', 'Lanterne Paille',
                'Tapis Oud Sable', 'Tasse Artisanal', 'Porte-Clés Cuivre'
            ])[1 + (id % 15)] || ' ' || LPAD((id % 1000)::text, 3, '0')
        ELSE name
    END,
    description = CASE
        WHEN category = 'Mode' THEN
            (ARRAY[
                'Robe longue fluide en viscose, coupe droite, idéale pour les soirées d''été.',
                'Chemise en lin lavé, col ouvert, parfaite pour les journées chaudes.',
                'Sac à main en cuir pleine fleur, bandoulière amovible, finition artisanale.',
                'Veste en coton bio, doublure légère, adaptée à la mi-saison.',
                'Pantalon droit en denim brut, taille haute, coupe intemporelle.',
                'Pull en maille fine mérinos, col rond, très doux au toucher.',
                'Baskets urbaines en cuir vegan, semelle coussinée, style sport chic.',
                'Foulard en soie naturelle, motif géométrique, toucher soyeux.',
                'Ceinture en cuir tanné végétal, boucle laiton, fabrication marocaine.',
                'Sandales plates en cuir tressé, semelle cuir, confort immédiat.',
                'Trench léger déperlant, ceinture ajustable, capuche amovible.',
                'Blouse en vichy coton, manches ballon, esprit rétro assumé.',
                'Jean slim en coton stretch, coupe brute, style décontracté.',
                'Cardigan en alpaga mélangé, maille torsadée, chaleur naturelle.',
                'Jupe plissée émeraude, longueur midi, mouvement fluide.'
            ])[1 + (id % 15)] || ' Référence ' || LPAD(id::text, 5, '0') || '.'
        WHEN category = 'Electronique' THEN
            (ARRAY[
                'Casque audio haute définition en mousse mémoire, son clair pour les trajets quotidiens.',
                'Smartwatch en acier inoxydable, écran lumineux, suivi sportif précis et design moderne.',
                'Enceinte portable en plastique recyclé, basses équilibrées pour l''atelier ou la maison.',
                'Tablette tactile ultra légère, écran AMOLED et autonomie prolongee pour le travail.',
                'Clavier mécanique compact, touches tactiles et finition noire élégante pour bureau.',
                'Chargeur USB-C double sortie, aluminium anodisé et sécurité thermique intégrée.',
                'Lampe LED ajustable en aluminium, lumière douce pour la lecture du soir.',
                'Mini projecteur compact, image nette et connectivité sans fil simple.',
                'Mouse gaming ergonomique, grip texturé et précision fluide pour le gaming.',
                'Drone pliable léger, stabilisation intelligente et prises de vue 4K.',
                'Webcam 4K avec son clair, idéal pour visioconférences et streaming.',
                'Haut-parleur de table en métal, diffusion sonore nette et design minimaliste.',
                'Lecteur audio portable, batterie longue durée et sortie Bluetooth fiable.',
                'Support de dock en aluminium, charge rapide et rangement discret.',
                'Souris sans fil éco-responsable, forme ergonomique pour des longues sessions.'
            ])[1 + (id % 15)] || ' Référence ' || LPAD(id::text, 5, '0') || '.'
        WHEN category = 'Maison' THEN
            (ARRAY[
                'Vase en céramique artisanale, finition mate, idéal pour un salon lumineux et élégant.',
                'Lanterne en bois naturel, lumière douce apportée par la matière brute.',
                'Table basse en cuir recyclé, formes arrondies et ambiance contemporaine.',
                'Linge de lit en lin lavé, respiration naturelle et confort textile premium.',
                'Lampe papier ocre, diffusion douce pour les coins lecture et travail.',
                'Coussins velours texturés, teintes chaudes et confort immédiat.',
                'Bassin de jardin miniature en métal, esthétique bohème et usage extérieur.',
                'Bougie ambre naturelle, parfum doux et lumière apaisante pendant la soirée.',
                'Miroir en fer forgé, bord fin et effet vintage discret pour l''intérieur.',
                'Tapis tissé en fibres naturelles, style méditerranéen et résistance quotidienne.',
                'Porte-serviettes en métal laqué, finition solide et install simple.',
                'Cache-pot en terre cuite, forme organique et parfaite pour plantes suspendues.',
                'Séchoir mural en acier, rangement pratique et design minimaliste.',
                'Cadre photo en bois massif, finition satinée pour les souvenirs à exposer.',
                'Panier tissé artisanal, organisation domestique et sensation authentique.'
            ])[1 + (id % 15)] || ' Référence ' || LPAD(id::text, 5, '0') || '.'
        WHEN category = 'Jardin' THEN
            (ARRAY[
                'Pot en céramique renforcée, parfait pour balcon et jardin urbain lumineux.',
                'Tuteur en bois massif, maintien stable pour plantes grimpantes et verdure.',
                'Arrosoir acier traité, bec souple et maniabilité aisée pour le jardinage quotidien.',
                'Lot de graines de basilic et menthe, idéal pour une culture simple en intérieur.',
                'Outil de taille léger, poignée ergonomique et acier durable pour l''entretien.',
                'Bassin de plantation moderne, facile à installer et utile pour petits jardins.',
                'Boîte de stockage en fibre naturelle, rangement pratique pour outils et semences.',
                'Lanterne de jardin en métal, ambiance chaude et finition protectrice.',
                'Support pot robuste, structure stable et adaptation à plusieurs contenants.',
                'Tapis de gazon synthétique, surface agréable et entretien réduit.',
                'Coffret graines bio, mélange de variétés parfumées et colorées.',
                'Paillis naturel enrichissant, aide à la croissance et au maintien de l''humidité.',
                'Mousseurs décoratifs en acier, parfait pour potager lumineux et contemporain.',
                'Plante suspendue élégante, feuillage long et usage décoratif efficace.',
                'Set d''outils de jardinage, résistance durable et confort d''usage renforcé.'
            ])[1 + (id % 15)] || ' Référence ' || LPAD(id::text, 5, '0') || '.'
        WHEN category = 'Beauté' THEN
            (ARRAY[
                'Soin visage botanique, formule douce pour peau sensible et éclat quotidien.',
                'Huile corporelle argan, texture riche et parfum discret pour peau nourrie.',
                'Crème nourrissante au sésame, hydratation profonde et confort immédiat.',
                'Masque minceur en argile, aide à lisser et tonifier le visage.',
                'Baume lèvres rose clair, douceur naturelle et protection légère.',
                'Sérum vitamine C, éclat boosté pour routine de matin et soir.',
                'Gommage miel doux, grains fins et texture enveloppante pour peau douce.',
                'Huile cheveux lumière, brillance naturelle et finition légère.',
                'Démaquillant à base de plantes, formule nettoyante sans agressivité.',
                'Sérum hydratant à l''aloé, confort durable et peau souple.',
                'Savon naturel en olive, mousse douce et odeur délicate.',
                'Parfum floral discret, notes fraîches et ambiance élégante.',
                'Lotion tonique à la rose, sensation rafraîchissante et peau équilibrée.',
                'Exfoliant à la fleur d''orange, éclat lumineux et texture douce.',
                'Crème mains bio, douceur intense et protection contre la sécheresse.'
            ])[1 + (id % 15)] || ' Référence ' || LPAD(id::text, 5, '0') || '.'
        WHEN category = 'Sport' THEN
            (ARRAY[
                'Sac de sport en nylon léger, compartiments pratiques pour entraînement quotidien.',
                'T-shirt respirant noir, tissu technique et confort renforcé pendant la course.',
                'Bouteille isotherme en acier, conservation de la température et usage mobile.',
                'Chaussure de course légère, semelle souple et amorti stable pour le quotidien.',
                'Short cycliste respirant, coupe sportive et matière sèche au toucher.',
                'Bandeau yoga souple, confort sans irritation pour entraînements doux.',
                'Haltère compact, prise en main solide et mouvement fluide en salle.',
                'Tapis yoga en coton, surface antidérapante et confort de repos.',
                'Pantalon trekking léger, mobilité améliorée et tissu protecteur.',
                'Gilet de running orange, visibilité accrue et ventilation renforcée.',
                'Raquette de beach légère, prise en main douce et rebond optimal.',
                'Chaussettes sport respirantes, réduction du frottement et confort quotidien.',
                'Mousqueton trail durable, fixation sécurisée pour l''équipement extérieur.',
                'Veste de running chaude, couche légère et isolation utile en hiver.',
                'Bouteille d''eau ergonomique, format pratique et fermeture fiable.'
            ])[1 + (id % 15)] || ' Référence ' || LPAD(id::text, 5, '0') || '.'
        WHEN category = 'Jouets' THEN
            (ARRAY[
                'Poupée en coton doux, design coloré et petite taille idéale pour enfants.',
                'Puzzle en bois naturel, formes simples et apprentissage visuel renforcé.',
                'Voiture rallye en plastique solide, roues souples et finition brillante.',
                'Peluche en mousse douce, matière légère et sécurité pour le sommeil.',
                'Dôme de construction en carton rigide, créativité libre et montage simple.',
                'Train junior en métal fini, roues silencieuses et allure ludique.',
                'Pistolet à eau léger, jeux extérieurs et mouvement amusant pour l''été.',
                'Château de jeu coloré, pièces faciles à assembler et décor attrayant.',
                'Cube sensoriel doux, textures variées et apprentissage tactile.',
                'Jeu de mémoire coloré, apprentissage visuel et attention renforcée.',
                'Puzzle 3D en carton, dimension amusante et esprit créatif.',
                'Sculpture créative colorée, motifs simples et petite taille pratique.',
                'Robot éducatif interactif, gestes simples et apprentissage progressif.',
                'Set de Lego inspiré nature, créativité libre et pièces sécurisées.',
                'Balle lumineuse légère, mouvement ludique et durable pour le jardin.'
            ])[1 + (id % 15)] || ' Référence ' || LPAD(id::text, 5, '0') || '.'
        WHEN category = 'Livres' THEN
            (ARRAY[
                'Roman marocain immersif, plume élégante et univers urbain très visuel.',
                'Guide de voyage au Maroc, itinéraires pratiques et conseils détaillés.',
                'Manuel de cuisine marocaine, recettes vivantes et ingrédients simples.',
                'Essai sur la créativité, idées concrètes et lecture enrichissante.',
                'Livre pour enfants, histoires courtes et illustrations lumineuses.',
                'Journal de bord pratique, structure claire et écriture douce.',
                'Anthologie poétique contemporaine, textes vivants et expression profonde.',
                'Guide d''entrepreneuriat, conseils clairs pour lancer une activité.',
                'Roman noir méditerranéen, suspense efficace et ambiance mystique.',
                'Cahier de culture vivante, idées originales et format agréable.',
                'Littérature contemporaine imagée, style fluide et univers riche.',
                'Mémoires de Medina, souvenirs détaillés et paysage touchant.',
                'Cuisine du Sud aux saveurs marquées, recettes de saison faciles.',
                'Atlas du design moderne, inspirations visuelles et références utiles.',
                'Bouquin d''histoire locale, textes accessibles et univers documenté.'
            ])[1 + (id % 15)] || ' Référence ' || LPAD(id::text, 5, '0') || '.'
        WHEN category = 'Alimentation' THEN
            (ARRAY[
                'Huile d''olive premium, goût fruité et usage quotidien pour la cuisine.',
                'Figues séchées marocaines, goût doux et texture moelleuse pour le petit-déjeuner.',
                'Miel de fleurs d''oranger, parfum floral et douceur naturelle intense.',
                'Épices Ras El Hanout, mélange équilibré pour plats mijotés et tajines.',
                'Poudre harissa chaude, saveur généreuse et caractère marqué en cuisine.',
                'Amandes grillées bio, croquant doux et goût naturel de noisette.',
                'Thé vert à la menthe, infusion fraîche et parfum léger pour la journée.',
                'Biscuits aux amandes, texture croquante et goût subtil de saffron.',
                'Confiture d''abricot maison, fruité et douce pour tartines ou desserts.',
                'Granola bio aux fruits secs, petit-déjeuner énergique et nutritionnel.',
                'Olives vertes parfumées, goût léger et préparation facile pour l''apéritif.',
                'Pâte de couscous artisanale, texture sèche et cuisson traditionnelle.',
                'Prunes séchées du Sud, saveur sucrée et texture tendre.',
                'Eau minérale légère, goût net et contexte de bien-être quotidien.',
                'Mélange d''épices rouge, saveur chaude et parfum intense au goût.'
            ])[1 + (id % 15)] || ' Référence ' || LPAD(id::text, 5, '0') || '.'
        WHEN category = 'Artisanat' THEN
            (ARRAY[
                'Poterie céramique zellige, texture artisanale et finition élégante pour la table.',
                'Sac tissé en fibres naturelles, fabrication locale et design audacieux.',
                'Lampe en fer forgé, chaleur douce et décoration raffinée pour les intérieurs.',
                'Plaque céramique colorée, style méditerranéen et usage décoratif.',
                'Tableau textile artisanal, motifs discrets et ambiance chaleureuse.',
                'Boîte en bois sculpté, stockage utile et finition noble et naturelle.',
                'Nappe tissée de terres, matière dense et impression confortable pour la table.',
                'Coffret cuir artisanal, élégance durable et fabrication locale authentique.',
                'Panier en rotin, fonction pratique et esprit bohème dans la maison.',
                'Poupée artisanale en tissu, détails soignés et univers traditionnel.',
                'Miroir céramique coloré, ligne douce et esthétique délicate.',
                'Lanterne en paille tressée, éclat chaud et style naturel.',
                'Tapis en laine douce, motifs géométriques et texture riche.',
                'Tasse artisanale émaillée, vaisselle élégante et usage quotidien.',
                'Porte-clés en cuivre poli, finition raffinée et effet vintage discret.'
            ])[1 + (id % 15)] || ' Référence ' || LPAD(id::text, 5, '0') || '.'
        ELSE description
    END
WHERE category IN ('Mode', 'Electronique', 'Maison', 'Jardin', 'Beauté', 'Sport', 'Jouets', 'Livres', 'Alimentation', 'Artisanat');
