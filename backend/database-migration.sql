-- Database Migration Script
-- Run this if you have an existing database that needs to be updated

-- Add password column to users table (for password login feature)
ALTER TABLE users ADD COLUMN IF NOT EXISTS password VARCHAR(255);

-- Add status column to orders table (for order tracking)
ALTER TABLE orders ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Placed';

-- Update existing orders to have 'Placed' status if null
UPDATE orders SET status = 'Placed' WHERE status IS NULL;

-- Verify changes
SELECT 'Users table structure:' as '';
DESCRIBE users;

SELECT 'Orders table structure:' as '';
DESCRIBE orders;

SELECT 'Sample orders with status:' as '';
SELECT id, user_id, total_price, order_date, status FROM orders LIMIT 5;
