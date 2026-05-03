-- Add payment system fields to orders table
-- This migration adds support for UPI and COD payment methods

ALTER TABLE orders ADD COLUMN payment_method VARCHAR(20);
ALTER TABLE orders ADD COLUMN payment_status VARCHAR(20);

-- Note: All columns are nullable to support existing orders
-- Existing orders will have NULL values for these fields and will continue working normally

-- Possible values:
-- payment_method: 'UPI', 'COD'
-- payment_status: 'PAID', 'PENDING'
