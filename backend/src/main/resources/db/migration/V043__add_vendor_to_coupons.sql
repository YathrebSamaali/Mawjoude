-- Associate coupons with their owning vendor.
ALTER TABLE coupons
    ADD COLUMN IF NOT EXISTS vendor_id BIGINT;

CREATE INDEX IF NOT EXISTS idx_coupons_vendor_id ON coupons(vendor_id);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE constraint_name = 'fk_coupons_vendor'
          AND table_name = 'coupons'
    ) THEN
        ALTER TABLE coupons
            ADD CONSTRAINT fk_coupons_vendor
            FOREIGN KEY (vendor_id) REFERENCES vendors(id);
    END IF;
END $$;