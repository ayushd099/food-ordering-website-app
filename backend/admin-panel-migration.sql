-- Admin Panel Migration Script
-- Run this to set up admin panel features

-- 1. Add role column to users table (if not exists)
ALTER TABLE users ADD COLUMN IF NOT EXISTS role ENUM('USER', 'ADMIN') DEFAULT 'USER';

-- 2. Create menu_items table
CREATE TABLE IF NOT EXISTS menu_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DOUBLE NOT NULL,
    category VARCHAR(100) NOT NULL,
    image_url VARCHAR(500),
    available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create an admin user (CHANGE EMAIL TO YOUR EMAIL)
-- First, find your user ID:
-- SELECT id, email FROM users;

-- Then update that user to admin:
-- UPDATE users SET role = 'ADMIN' WHERE email = 'your@email.com';

-- 4. Insert sample menu items (optional - for testing)
INSERT INTO menu_items (name, description, price, category, image_url, available) VALUES
('Margherita Pizza', 'Classic tomato sauce, fresh mozzarella & basil', 199, 'Pizza', 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&h=500&fit=crop', TRUE),
('Pepperoni Pizza', 'Loaded with pepperoni & melted cheese', 249, 'Pizza', 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&h=500&fit=crop', TRUE),
('Veggie Supreme Pizza', 'Fresh vegetables, olives & herbs', 229, 'Pizza', 'https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=500&h=500&fit=crop', TRUE),
('BBQ Chicken Pizza', 'Smoky BBQ sauce with grilled chicken', 279, 'Pizza', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&h=500&fit=crop', TRUE),
('Cheese Burst Pizza', 'Extra cheese with stuffed crust', 299, 'Pizza', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=500&fit=crop', TRUE),
('Classic Burger', 'Juicy beef patty with fresh vegetables', 149, 'Burger', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&h=500&fit=crop', TRUE),
('Cheese Burger', 'Double cheese with special sauce', 179, 'Burger', 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&h=500&fit=crop', TRUE),
('Chicken Burger', 'Crispy chicken with mayo', 169, 'Burger', 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=500&h=500&fit=crop', TRUE),
('Alfredo Pasta', 'Creamy white sauce pasta', 199, 'Pasta', 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=500&h=500&fit=crop', TRUE),
('Penne Arrabbiata', 'Spicy tomato sauce pasta', 189, 'Pasta', 'https://images.unsplash.com/photo-1598866594230-a7c12756260f?w=500&h=500&fit=crop', TRUE),
('French Fries', 'Crispy golden fries', 99, 'Fries', 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500&h=500&fit=crop', TRUE),
('Peri Peri Fries', 'Spicy seasoned fries', 129, 'Fries', 'https://images.unsplash.com/photo-1630384082525-1e9e6f4d8e6e?w=500&h=500&fit=crop', TRUE),
('Garlic Bread', 'Toasted bread with garlic butter', 79, 'Garlic Bread', 'https://images.unsplash.com/photo-1573140401552-388e3ead0b5e?w=500&h=500&fit=crop', TRUE),
('Cheese Garlic Bread', 'Garlic bread with melted cheese', 99, 'Garlic Bread', 'https://images.unsplash.com/photo-1619096252214-ef06c45683e3?w=500&h=500&fit=crop', TRUE);

-- 5. Verify setup
SELECT 'Users with ADMIN role:' as '';
SELECT id, name, email, role FROM users WHERE role = 'ADMIN';

SELECT 'Total menu items:' as '';
SELECT COUNT(*) as total_items FROM menu_items;

SELECT 'Available menu items:' as '';
SELECT COUNT(*) as available_items FROM menu_items WHERE available = TRUE;
