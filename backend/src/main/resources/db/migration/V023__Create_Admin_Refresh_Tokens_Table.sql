-- Create Admin Refresh Tokens table for session management
CREATE TABLE IF NOT EXISTS admin_refresh_tokens (
    id BIGSERIAL PRIMARY KEY,
    admin_id BIGINT NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    revoked BOOLEAN DEFAULT FALSE,
    revoked_at TIMESTAMP,
    revocation_reason VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_refresh_token_admin FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_refresh_token_admin ON admin_refresh_tokens(admin_id);
CREATE INDEX IF NOT EXISTS idx_refresh_token_token ON admin_refresh_tokens(token);
CREATE INDEX IF NOT EXISTS idx_refresh_token_expiry ON admin_refresh_tokens(expires_at);
CREATE INDEX IF NOT EXISTS idx_refresh_token_revoked ON admin_refresh_tokens(revoked);

-- Add comment for documentation
COMMENT ON TABLE admin_refresh_tokens IS 'Refresh tokens for admin session management and token renewal';