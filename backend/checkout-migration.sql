-- Add delivery details columns to orders table
-- Run this migration to add checkout fields

ALTER TABLE orders 
ADD COLUMN delivery_name VARCHAR(255),
ADD COLUMN delivery_phone VARCHAR(20),
ADD COLUMN delivery_address TEXT,
ADD COLUMN delivery_city VARCHAR(100),
ADD COLUMN delivery_pincode VARCHAR(10),
ADD COLUMN delivery_instructions TEXT;

-- Add index for faster queries
CREATE INDEX idx_order_phone ON orders(delivery_phone);
CREATE INDEX idx_order_pincode ON orders(delivery_pincode);
