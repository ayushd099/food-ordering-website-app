-- Add delivery system and estimated delivery time fields to orders table
-- This migration adds support for delivery charges, distance tracking, and estimated delivery times

ALTER TABLE orders ADD COLUMN delivery_distance DECIMAL(5,2);
ALTER TABLE orders ADD COLUMN delivery_charge DECIMAL(10,2);
ALTER TABLE orders ADD COLUMN items_total DECIMAL(10,2);
ALTER TABLE orders ADD COLUMN preparation_time INT;
ALTER TABLE orders ADD COLUMN delivery_time INT;
ALTER TABLE orders ADD COLUMN estimated_delivery_time VARCHAR(50);

-- Note: All columns are nullable to support existing orders
-- Existing orders will have NULL values for these fields and will continue working normally
