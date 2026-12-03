-- Create platform commission configuration table
CREATE TABLE IF NOT EXISTS platform_commission_config (
    id BIGSERIAL PRIMARY KEY,
    commission_rate DECIMAL(5, 2) NOT NULL DEFAULT 10.00,
    description VARCHAR(255),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE platform_commission_config IS 'Platform commission configuration';
COMMENT ON COLUMN platform_commission_config.commission_rate IS 'Commission percentage (e.g., 10.00 for 10%)';

-- Insert default commission configuration only if table is empty
INSERT INTO platform_commission_config (commission_rate, description, is_active, created_at, updated_at)
SELECT 10.00, 'Commission par défaut de la plateforme', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM platform_commission_config);

-- Add commission tracking to order_items table
ALTER TABLE order_items
ADD COLUMN IF NOT EXISTS commission_amount DECIMAL(10, 2) DEFAULT 0.00;

ALTER TABLE order_items
ADD COLUMN IF NOT EXISTS vendor_net_amount DECIMAL(10, 2) DEFAULT 0.00;

ALTER TABLE order_items
ADD COLUMN IF NOT EXISTS commission_rate DECIMAL(5, 2) DEFAULT 0.00;

COMMENT ON COLUMN order_items.commission_amount IS 'Commission amount for this order item';
COMMENT ON COLUMN order_items.vendor_net_amount IS 'Net amount paid to vendor after commission';
COMMENT ON COLUMN order_items.commission_rate IS 'Commission rate applied (percentage)';

-- Add commission tracking to orders table
ALTER TABLE orders
ADD COLUMN IF NOT EXISTS total_commission DECIMAL(10, 2) DEFAULT 0.00;

ALTER TABLE orders
ADD COLUMN IF NOT EXISTS vendor_net_total DECIMAL(10, 2) DEFAULT 0.00;

COMMENT ON COLUMN orders.total_commission IS 'Total commission for this order';
COMMENT ON COLUMN orders.vendor_net_total IS 'Total net amount to vendor after commission';

-- Create commission history table for tracking all commissions
CREATE TABLE IF NOT EXISTS commission_history (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL,
    order_item_id BIGINT NOT NULL,
    vendor_id BIGINT NOT NULL,
    gross_amount DECIMAL(10, 2) NOT NULL,
    commission_rate DECIMAL(5, 2) NOT NULL,
    commission_amount DECIMAL(10, 2) NOT NULL,
    vendor_net_amount DECIMAL(10, 2) NOT NULL,
    payment_status VARCHAR(50) DEFAULT 'PENDING',
    paid_at TIMESTAMP NULL,
    refunded_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (order_item_id) REFERENCES order_items(id) ON DELETE CASCADE,
    FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_commission_history_vendor_id ON commission_history(vendor_id);
CREATE INDEX IF NOT EXISTS idx_commission_history_order_id ON commission_history(order_id);
CREATE INDEX IF NOT EXISTS idx_commission_history_payment_status ON commission_history(payment_status);
CREATE INDEX IF NOT EXISTS idx_commission_history_created_at ON commission_history(created_at);

COMMENT ON TABLE commission_history IS 'Commission history for tracking all commissions';
COMMENT ON COLUMN commission_history.gross_amount IS 'Original sale amount';
COMMENT ON COLUMN commission_history.commission_rate IS 'Commission rate applied';
COMMENT ON COLUMN commission_history.commission_amount IS 'Commission deducted';
COMMENT ON COLUMN commission_history.vendor_net_amount IS 'Net amount to vendor';
COMMENT ON COLUMN commission_history.payment_status IS 'PENDING, PAID, REFUNDED';

-- Create vendor payment tracking table
CREATE TABLE IF NOT EXISTS vendor_payments (
    id BIGSERIAL PRIMARY KEY,
    vendor_id BIGINT NOT NULL,
    order_id BIGINT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    commission_amount DECIMAL(10, 2) NOT NULL,
    vendor_net_amount DECIMAL(10, 2) NOT NULL,
    payment_status VARCHAR(50) DEFAULT 'PENDING',
    payment_method VARCHAR(50),
    payment_reference VARCHAR(255),
    paid_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_vendor_payments_vendor_id ON vendor_payments(vendor_id);
CREATE INDEX IF NOT EXISTS idx_vendor_payments_payment_status ON vendor_payments(payment_status);
CREATE INDEX IF NOT EXISTS idx_vendor_payments_created_at ON vendor_payments(created_at);

COMMENT ON TABLE vendor_payments IS 'Vendor payment tracking';
COMMENT ON COLUMN vendor_payments.total_amount IS 'Total order amount';
COMMENT ON COLUMN vendor_payments.commission_amount IS 'Commission deducted';
COMMENT ON COLUMN vendor_payments.vendor_net_amount IS 'Net amount paid to vendor';
COMMENT ON COLUMN vendor_payments.payment_status IS 'PENDING, PROCESSING, PAID, CANCELLED';
