ALTER TABLE user_activity
    DROP CONSTRAINT IF EXISTS chk_user_activity_type;

ALTER TABLE user_activity
    ADD CONSTRAINT chk_user_activity_type CHECK (activity_type IN (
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
        'REVIEW',
        'COMPARE',
        'ABANDON',
        'SESSION_TRACKING'
    ));