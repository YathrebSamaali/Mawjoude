-- Dedicated interaction history for recommendation data preparation.
-- Existing user_events remains the application event stream; this table is
-- intended for normalized user-product activity used by analytics and ML.
CREATE TABLE IF NOT EXISTS categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    image_url TEXT,
    display_order INTEGER DEFAULT 0,
    parent_id BIGINT REFERENCES categories(id) ON DELETE SET NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_activity (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT,
    product_id BIGINT,
    activity_type VARCHAR(50) NOT NULL,
    category_id BIGINT,
    occurred_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB,
    CONSTRAINT fk_user_activity_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_user_activity_product
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
    CONSTRAINT fk_user_activity_category
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    CONSTRAINT chk_user_activity_type
        CHECK (activity_type IN (
            'VIEW_PRODUCT',
            'CLICK_PRODUCT',
            'SEARCH',
            'VIEW_CATEGORY',
            'ADD_TO_CART',
            'REMOVE_FROM_CART',
            'ADD_TO_WISHLIST',
            'REMOVE_FROM_WISHLIST',
            'PURCHASE',
            'RATING',
            'REVIEW'
        )),
    CONSTRAINT chk_user_activity_target
        CHECK (user_id IS NOT NULL OR product_id IS NOT NULL OR category_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_user_activity_user_occurred
    ON user_activity(user_id, occurred_at DESC);

CREATE INDEX IF NOT EXISTS idx_user_activity_product_occurred
    ON user_activity(product_id, occurred_at DESC);

CREATE INDEX IF NOT EXISTS idx_user_activity_type_occurred
    ON user_activity(activity_type, occurred_at DESC);

CREATE INDEX IF NOT EXISTS idx_user_activity_category_occurred
    ON user_activity(category_id, occurred_at DESC);