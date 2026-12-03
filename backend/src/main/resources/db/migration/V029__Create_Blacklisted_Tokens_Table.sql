-- Create blacklisted_tokens table for token revocation
CREATE TABLE IF NOT EXISTS blacklisted_tokens (
    id BIGSERIAL PRIMARY KEY,
    token VARCHAR(500) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    revoked_at TIMESTAMP NOT NULL,
    revoked_by VARCHAR(255),
    reason VARCHAR(500)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_blacklisted_token ON blacklisted_tokens(token);
CREATE INDEX IF NOT EXISTS idx_blacklisted_expires_at ON blacklisted_tokens(expires_at);
