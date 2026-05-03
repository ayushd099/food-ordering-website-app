-- Add phone_number column to users table
-- This migration adds phone number support to the user account system
-- Existing users will have NULL phone_number and can continue using the system normally

ALTER TABLE users ADD COLUMN phone_number VARCHAR(15);

-- Note: This column is nullable to support existing users
-- New signups will be required to provide a phone number
