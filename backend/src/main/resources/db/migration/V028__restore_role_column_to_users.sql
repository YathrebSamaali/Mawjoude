-- Restore the role column expected by the JPA User entity.
-- This compensates for the earlier migration that dropped the column even though the model still requires it.

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'USER';

UPDATE users
SET role = 'USER'
WHERE role IS NULL OR role = '';
