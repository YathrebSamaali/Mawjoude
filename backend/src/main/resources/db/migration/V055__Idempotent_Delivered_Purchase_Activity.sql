CREATE UNIQUE INDEX IF NOT EXISTS uq_user_activity_delivered_purchase_item
    ON user_activity ((metadata->>'orderItemId'))
    WHERE activity_type = 'PURCHASE' AND metadata ? 'orderItemId';