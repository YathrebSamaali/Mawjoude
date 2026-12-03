-- Création de la table coupons
CREATE TABLE IF NOT EXISTS coupons (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('percentage', 'fixed')),
    value DECIMAL(10, 2) NOT NULL CHECK (value > 0),
    min_order DECIMAL(10, 2) DEFAULT 0 CHECK (min_order >= 0),
    max_discount DECIMAL(10, 2) CHECK (max_discount >= 0),
    usage_limit INTEGER CHECK (usage_limit > 0),
    used_count INTEGER DEFAULT 0 CHECK (used_count >= 0),
    start_date TIMESTAMP,
    end_date TIMESTAMP,
    description VARCHAR(1000) NOT NULL,
    applicable_products TEXT,
    applicable_categories TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index pour améliorer les performances des recherches par code
CREATE INDEX idx_coupons_code ON coupons(code);
CREATE INDEX idx_coupons_active ON coupons(is_active);
CREATE INDEX idx_coupons_dates ON coupons(start_date, end_date);

-- Commentaires sur la table
COMMENT ON TABLE coupons IS 'Table des codes promotionnels (coupons) qui nécessitent une saisie manuelle au checkout';
COMMENT ON COLUMN coupons.code IS 'Code unique du coupon (ex: WELCOME10, SUMMER15)';
COMMENT ON COLUMN coupons.type IS 'Type de réduction: percentage (pourcentage) ou fixed (montant fixe)';
COMMENT ON COLUMN coupons.value IS 'Valeur de la réduction (pourcentage ou montant)';
COMMENT ON COLUMN coupons.min_order IS 'Montant minimum de commande requis pour utiliser le coupon';
COMMENT ON COLUMN coupons.max_discount IS 'Montant maximum de réduction applicable (optionnel)';
COMMENT ON COLUMN coupons.usage_limit IS 'Nombre maximum d utilisations du coupon (null = illimité)';
COMMENT ON COLUMN coupons.used_count IS 'Nombre de fois que le coupon a été utilisé';
COMMENT ON COLUMN coupons.start_date IS 'Date de début de validité du coupon';
COMMENT ON COLUMN coupons.end_date IS 'Date de fin de validité du coupon';
COMMENT ON COLUMN coupons.applicable_products IS 'Liste des IDs des produits concernés (JSON array, optionnel)';
COMMENT ON COLUMN coupons.applicable_categories IS 'Liste des IDs des catégories concernées (JSON array, optionnel)';
COMMENT ON COLUMN coupons.is_active IS 'Statut d activation du coupon (true = actif, false = désactivé)';

-- Trigger pour mettre à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_coupons_updated_at BEFORE UPDATE ON coupons
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
