-- Complete Admin Panel Setup Script
-- This script sets up everything needed for the admin panel
-- Run this once to set up the complete system

-- ============================================
-- STEP 1: Add role column to users table
-- ============================================
ALTER TABLE users ADD COLUMN IF NOT EXISTS role ENUM('USER', 'ADMIN') DEFAULT 'USER';

-- ============================================
-- STEP 2: Create menu_items table
-- ============================================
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

-- ============================================
-- STEP 3: Populate menu items (33 items)
-- ============================================

-- PIZZA (6 items)
INSERT INTO menu_items (name, description, price, category, image_url, available) VALUES
('Margherita Pizza', 'Classic tomato sauce, fresh mozzarella & basil', 199, 'Pizza', 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&h=500&fit=crop', TRUE),
('Pepperoni Pizza', 'Loaded with pepperoni & melted cheese', 249, 'Pizza', 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&h=500&fit=crop', TRUE),
('Veggie Supreme Pizza', 'Fresh vegetables, olives & herbs', 229, 'Pizza', 'https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=500&h=500&fit=crop', TRUE),
('BBQ Chicken Pizza', 'Smoky BBQ sauce with grilled chicken', 279, 'Pizza', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&h=500&fit=crop', TRUE),
('Cheese Burst Pizza', 'Extra cheese with stuffed crust', 299, 'Pizza', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=500&fit=crop', TRUE),
('Mexican Pizza', 'Spicy jalapeños, corn & bell peppers', 269, 'Pizza', 'https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?w=500&h=500&fit=crop', TRUE);

-- BURGER (5 items)
INSERT INTO menu_items (name, description, price, category, image_url, available) VALUES
('Classic Burger', 'Juicy beef patty with fresh vegetables', 149, 'Burger', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&h=500&fit=crop', TRUE),
('Cheese Burger', 'Double cheese with special sauce', 179, 'Burger', 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&h=500&fit=crop', TRUE),
('Chicken Burger', 'Crispy chicken with mayo', 199, 'Burger', 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=500&h=500&fit=crop', TRUE),
('Veggie Burger', 'Healthy veggie patty with fresh greens', 159, 'Burger', 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=500&h=500&fit=crop', TRUE),
('Spicy Chicken Burger', 'Hot & spicy chicken with jalapeños', 209, 'Burger', 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=500&h=500&fit=crop', TRUE);

-- PASTA (3 items)
INSERT INTO menu_items (name, description, price, category, image_url, available) VALUES
('Alfredo Pasta', 'Creamy white sauce pasta', 179, 'Pasta', 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=500&h=500&fit=crop', TRUE),
('Arrabiata Pasta', 'Spicy tomato sauce pasta', 169, 'Pasta', 'https://images.unsplash.com/photo-1598866594230-a7c12756260f?w=500&h=500&fit=crop', TRUE),
('Pesto Pasta', 'Fresh basil pesto with parmesan', 189, 'Pasta', 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=500&h=500&fit=crop', TRUE);

-- RED SAUCE PASTA (2 items)
INSERT INTO menu_items (name, description, price, category, image_url, available) VALUES
('Red Sauce Pasta', 'Classic tomato sauce pasta', 159, 'Red Sauce Pasta', 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=500&h=500&fit=crop', TRUE),
('Spicy Red Sauce Pasta', 'Tangy tomato sauce with chili flakes', 179, 'Red Sauce Pasta', 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=500&h=500&fit=crop', TRUE);

-- FRIES (3 items)
INSERT INTO menu_items (name, description, price, category, image_url, available) VALUES
('French Fries', 'Crispy golden fries', 99, 'Fries', 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500&h=500&fit=crop', TRUE),
('Cheese Fries', 'Fries loaded with melted cheese', 129, 'Fries', 'https://images.unsplash.com/photo-1630384082525-1e9e6f4d8e6e?w=500&h=500&fit=crop', TRUE),
('Peri Peri Fries', 'Spicy seasoned fries', 119, 'Fries', 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=500&h=500&fit=crop', TRUE);

-- GARLIC BREAD (3 items)
INSERT INTO menu_items (name, description, price, category, image_url, available) VALUES
('Garlic Bread', 'Toasted bread with garlic butter', 89, 'Garlic Bread', 'https://images.unsplash.com/photo-1573140401552-388e3ead0b5e?w=500&h=500&fit=crop', TRUE),
('Cheese Garlic Bread', 'Garlic bread with melted cheese', 119, 'Garlic Bread', 'https://images.unsplash.com/photo-1619096252214-ef06c45683e3?w=500&h=500&fit=crop', TRUE),
('Stuffed Garlic Bread', 'Garlic bread stuffed with cheese & herbs', 149, 'Garlic Bread', 'https://images.unsplash.com/photo-1534939561126-855b8675edd7?w=500&h=500&fit=crop', TRUE);

-- POCKET PIZZA (3 items)
INSERT INTO menu_items (name, description, price, category, image_url, available) VALUES
('Veg Pocket Pizza', 'Handheld pizza with veggie filling', 99, 'Pocket Pizza', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&h=500&fit=crop', TRUE),
('Chicken Pocket Pizza', 'Pocket pizza with chicken & cheese', 129, 'Pocket Pizza', 'https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=500&h=500&fit=crop', TRUE),
('Paneer Pocket Pizza', 'Pocket pizza with paneer & spices', 119, 'Pocket Pizza', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=500&fit=crop', TRUE);

-- COMBOS (4 items)
INSERT INTO menu_items (name, description, price, category, image_url, available) VALUES
('Pizza + Coke Combo', 'Any regular pizza with Coke', 299, 'Combos', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=500&fit=crop', TRUE),
('Burger + Fries Combo', 'Any burger with fries & drink', 249, 'Combos', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&h=500&fit=crop', TRUE),
('Pasta + Garlic Bread Combo', 'Any pasta with garlic bread', 269, 'Combos', 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=500&h=500&fit=crop', TRUE),
('Family Combo', '2 Pizzas + 2 Cokes + Fries', 699, 'Combos', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=500&fit=crop', TRUE);

-- ============================================
-- STEP 4: Verification
-- ============================================
SELECT '========================================' as '';
SELECT 'SETUP COMPLETE!' as '';
SELECT '========================================' as '';

SELECT 'Users table has role column:' as '';
DESCRIBE users;

SELECT 'Menu items table created:' as '';
DESCRIBE menu_items;

SELECT 'Total menu items inserted:' as '';
SELECT COUNT(*) as total_items FROM menu_items;

SELECT 'Menu items by category:' as '';
SELECT category, COUNT(*) as count FROM menu_items GROUP BY category ORDER BY category;

SELECT '========================================' as '';
SELECT 'NEXT STEPS:' as '';
SELECT '1. Create admin user: UPDATE users SET role = "ADMIN" WHERE email = "your@email.com";' as '';
SELECT '2. Restart backend server' as '';
SELECT '3. Login as admin and test!' as '';
SELECT '========================================' as '';
