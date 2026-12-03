-- Add password reset fields to users table if they are not already present.
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS password_reset_code VARCHAR(255);

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS password_reset_code_expires_at TIMESTAMP;
