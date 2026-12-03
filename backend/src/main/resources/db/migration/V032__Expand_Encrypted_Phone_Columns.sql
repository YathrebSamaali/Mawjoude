-- Ensure encrypted user/vendor phone numbers fit in the database
ALTER TABLE users ALTER COLUMN phone_number TYPE VARCHAR(255);
ALTER TABLE vendors ALTER COLUMN phone_number TYPE VARCHAR(255);
