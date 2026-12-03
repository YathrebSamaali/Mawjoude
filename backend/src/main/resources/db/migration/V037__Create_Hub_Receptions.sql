CREATE TABLE IF NOT EXISTS hub_receptions (
    id BIGSERIAL PRIMARY KEY,
    seller_order_id BIGINT NOT NULL UNIQUE,
    received_by BIGINT,
    received_at TIMESTAMP,
    quantity_expected INTEGER NOT NULL DEFAULT 0,
    quantity_received INTEGER NOT NULL DEFAULT 0,
    notes TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_hub_receptions_seller_order
        FOREIGN KEY (seller_order_id) REFERENCES seller_orders(id) ON DELETE CASCADE,
    CONSTRAINT chk_hub_receptions_quantities
        CHECK (quantity_expected >= 0 AND quantity_received >= 0)
);

CREATE INDEX IF NOT EXISTS idx_hub_receptions_status ON hub_receptions(status);
CREATE INDEX IF NOT EXISTS idx_hub_receptions_received_at ON hub_receptions(received_at);