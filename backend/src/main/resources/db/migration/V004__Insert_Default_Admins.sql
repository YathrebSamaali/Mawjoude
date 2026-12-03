-- Insert default admin users
-- Passwords are encoded with BCryptPasswordEncoder (strength 10)
-- These are only used for initial testing; AdminInitializer will verify/create them at startup

/*
-- Insert default admin users if they don't exist
INSERT INTO admins (email, password, first_name, last_name, is_active, created_at, updated_at)
VALUES 
    ('admin@reco.com', '$2a$10$V2yJLnAIyRJWOQNhFxE4KeJbLDf9w4QjKkF8Xt5GtKj9X8QpKQVsq', 'Admin', 'Reco', true, NOW(), NOW()),
    ('admin@example.com', '$2a$10$V2yJLnAIyRJWOQNhFxE4KeJbLDf9w4QjKkF8Xt5GtKj9X8QpKQVsq', 'Admin', 'Example', true, NOW(), NOW()),
    ('superadmin@system.com', '$2a$10$slYQmyNdGzin7olVMN8/l.u0YvzE/pS2Y0yp5yL8q2X.fQ7Yly', 'Super', 'Admin', true, NOW(), NOW())
ON CONFLICT (email) DO UPDATE SET updated_at = NOW();
*/
