CREATE TABLE IF NOT EXISTS seller_orders (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL,
    vendor_id BIGINT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    commission_rate NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    commission_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    vendor_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    sent_to_hub_at TIMESTAMP,
    received_at_hub_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_seller_orders_order_vendor UNIQUE (order_id, vendor_id),
    CONSTRAINT fk_seller_orders_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_seller_orders_vendor FOREIGN KEY (vendor_id) REFERENCES vendors(id)
);

ALTER TABLE order_items
    ADD COLUMN IF NOT EXISTS seller_order_id BIGINT;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_order_items_seller_order'
    ) THEN
        ALTER TABLE order_items
            ADD CONSTRAINT fk_order_items_seller_order
            FOREIGN KEY (seller_order_id) REFERENCES seller_orders(id);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_seller_orders_order_id ON seller_orders(order_id);
CREATE INDEX IF NOT EXISTS idx_seller_orders_vendor_id ON seller_orders(vendor_id);
CREATE INDEX IF NOT EXISTS idx_seller_orders_status ON seller_orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_seller_order_id ON order_items(seller_order_id);