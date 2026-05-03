# 🍽️ Food Ordering Web Application

A **modern, scalable, and fully functional restaurant food ordering web application** designed to provide a seamless digital experience for both customers and restaurant owners. This project focuses on **real-world usability**, allowing small and medium-sized restaurants to manage their online presence, orders, and payments without relying on third-party platforms like **Zomato or Swiggy**.

The application is built with a **clean architecture**, ensuring smooth performance, easy customization, and a visually appealing user interface.

---

# 🚀 Key Features

## 🔹 1. Dynamic Branding System

The application allows you to **change the restaurant name from a single configuration file**, and it automatically updates across the entire platform.
This includes:

* Website Title
* Navbar Branding
* Invoice Header
* Admin Dashboard
* Payment Section (UPI Name)

👉 This makes the project highly reusable for multiple restaurants.

---

## 🔐 2. User Authentication System

A secure authentication system is implemented for users:

* User Signup
* User Login
* Session Handling
* Personalized Dashboard

Users can manage their orders and track their activity securely.

---

## 🍔 3. Interactive Menu System

The menu is designed to be **user-friendly and dynamic**, providing:

* Category-wise food items (e.g., Starters, Main Course, Desserts)
* Search functionality for quick access
* Clean UI for better readability
* Dynamic data loading from backend

---

## 🛒 4. Smart Cart Management

The cart system works in real-time and includes:

* Add to Cart
* Remove Items
* Quantity Adjustment
* Instant Price Calculation

👉 Ensures smooth and responsive user experience.

---

## 💳 5. Checkout & Payment System

A complete checkout flow is implemented with delivery details and payment options.

### Payment Methods:

* **UPI Payment**

  * QR Code Integration
  * UPI Deep Link Support
* **Cash on Delivery (COD)**

### Payment Status:

* ✅ PAID
* ⏳ PENDING

👉 This simulates a real-world payment workflow.

---

## 📦 6. Order Management & Tracking

Users can:

* View Order History
* Track Order Status
* Check Payment Details

Each order is stored with complete information for future reference.

---

## 🧾 7. Invoice Generation

After placing an order, a **detailed invoice** is generated including:

* Order Details
* Items List
* Total Amount
* Payment Status
* Restaurant Branding

---

## 🛠️ 8. Admin Dashboard

A powerful admin panel is provided for managing the system:

### Admin Capabilities:

* Manage Orders (Update status, view details)
* Manage Users
* Add / Update / Delete Menu Items
* Monitor system activity

👉 This makes the application production-ready.

---

# 🛠️ Tech Stack

## Frontend:

* HTML5
* CSS3
* JavaScript

## Backend:

* Java (Spring Boot)

## Database:

* MySQL

👉 This combination ensures **performance + scalability + simplicity**.

---

# ⚙️ Dynamic Configuration

You can easily customize the restaurant branding using a single file:

```js
const RESTAURANT_NAME = "Your Restaurant Name";
```

📁 File Location: `config.js`

### This automatically updates:

* Website Name
* Navbar
* Invoice
* Admin Panel
* UPI Payment Name

👉 No need to change multiple files — everything is centralized.

---

# 💳 Payment System Details

### UPI Payment (Demo-Based)

* QR Code scanning support
* UPI deep linking
* Simulated confirmation system

### Cash on Delivery (COD)

* Simple and widely used fallback option

---

# 📁 Project Structure

```
/frontend        → UI (HTML, CSS, JS)
/backend         → Spring Boot Application
/config.js       → Dynamic Configuration
/index.html      → Entry Point
/menu.html       → Menu Page
/admin           → Admin Dashboard
```

---

# ▶️ How to Run

## 🔹 Frontend

Just open the main file:

```
index.html
```

## 🔹 Backend

1. Run Spring Boot application
2. Connect MySQL database
3. Configure database credentials in `application.properties`
4. Start the server

👉 Make sure backend is running for full functionality.

---

# 🎯 Use Case

This project is ideal for:

* Small Restaurants
* Cloud Kitchens
* Local Food Businesses

It helps them:

* Take direct orders
* Avoid high commission fees
* Build their own brand

---

# 🌟 Highlights

* Fully customizable branding
* Beginner-friendly architecture
* Real-world project implementation
* Clean and modern UI/UX
* Scalable backend structure
* Lightweight and fast


---

# 👨‍💻 Authors

**Vansh Jain**
**Ayush Kushwaha**

---

# 💡 Final Note

This project is not just a basic CRUD application — it is a **complete end-to-end food ordering system** that demonstrates:

* Frontend + Backend integration
* Real-world payment simulation
* User and Admin workflows
* Scalable design principles

👉 Perfect for **resume projects, interviews, and real-world deployment**.
