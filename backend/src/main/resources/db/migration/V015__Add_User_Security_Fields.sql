-- Add security fields to users table for account lockout and email verification
ALTER TABLE users
ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE NOT NULL;

ALTER TABLE users
ADD COLUMN IF NOT EXISTS email_verification_token VARCHAR(255);

ALTER TABLE users
ADD COLUMN IF NOT EXISTS email_verification_token_expires_at TIMESTAMP;

ALTER TABLE users
ADD COLUMN IF NOT EXISTS failed_login_attempts INTEGER DEFAULT 0 NOT NULL;

ALTER TABLE users
ADD COLUMN IF NOT EXISTS lockout_until TIMESTAMP;

-- Add index for email verification token lookup
CREATE INDEX IF NOT EXISTS idx_users_email_verification_token ON users(email_verification_token) WHERE email_verification_token IS NOT NULL;

-- Add index for lockout queries
CREATE INDEX IF NOT EXISTS idx_users_lockout_until ON users(lockout_until) WHERE lockout_until IS NOT NULL;
