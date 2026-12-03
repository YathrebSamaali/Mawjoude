CREATE TABLE IF NOT EXISTS delivery_companies (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(100),
    email VARCHAR(255),
    api_base_url TEXT,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS deliveries (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL UNIQUE,
    delivery_company_id BIGINT NOT NULL,
    tracking_number VARCHAR(255) UNIQUE,
    status VARCHAR(30) NOT NULL DEFAULT 'CREATED',
    shipping_fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    cod_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    failure_reason TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    picked_up_at TIMESTAMP,
    in_transit_at TIMESTAMP,
    out_for_delivery_at TIMESTAMP,
    delivered_at TIMESTAMP,
    failed_at TIMESTAMP,
    returned_at TIMESTAMP,
    CONSTRAINT fk_deliveries_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_deliveries_company FOREIGN KEY (delivery_company_id) REFERENCES delivery_companies(id)
);

CREATE INDEX IF NOT EXISTS idx_deliveries_status ON deliveries(status);
CREATE INDEX IF NOT EXISTS idx_deliveries_company_id ON deliveries(delivery_company_id);