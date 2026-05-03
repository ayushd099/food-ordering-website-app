// API Base URL (shared across scripts)
if (typeof API_BASE_URL === 'undefined') {
    var API_BASE_URL = 'http://localhost:8080/api';
}

// Menu items will be loaded from database
let menuItems = [];

// Load menu from database on page load
document.addEventListener('DOMContentLoaded', () => {
    loadMenuFromDatabase();
});

// Load menu items from database
async function loadMenuFromDatabase() {
    try {
        const response = await fetch(`${API_BASE_URL}/menu`);
        
        if (response.ok) {
            const dbMenuItems = await response.json();
            
            // Transform database items to match existing format
            menuItems = dbMenuItems.map(item => ({
                id: `db-${item.id}`,
                name: item.name,
                price: item.price,
                category: item.category.toLowerCase().replace(/ /g, '-'),
                image: item.imageUrl || 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=500&fit=crop',
                description: item.description || 'Delicious food item'
            }));
            
            // Display menu
            displayMenu(menuItems);
        } else {
            console.error('Failed to load menu from database');
            showError('Failed to load menu. Please try again.');
        }
    } catch (error) {
        console.error('Error loading menu:', error);
        showError('Error loading menu. Please check your connection.');
    }
}

// Display menu items
function displayMenu(items) {
    const menuGrid = document.getElementById('menuGrid');
    
    if (items.length === 0) {
        menuGrid.innerHTML = '<p style="text-align: center; color: var(--text-secondary); grid-column: 1/-1;">No menu items available at the moment.</p>';
        return;
    }
    
    menuGrid.innerHTML = items.map(item => `
        <div class="food-card" data-category="${item.category}">
            <div class="food-image">
                <img src="${item.image}" alt="${item.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=500&fit=crop'">
            </div>
            <div class="food-details">
                <h3 class="food-name">${item.name}</h3>
                <p class="food-description">${item.description}</p>
                <div class="food-price">₹${item.price}</div>
                <button class="add-to-cart-btn" onclick="addToCart('${item.id}', '${item.name}', ${item.price})">
                    <i class="fas fa-cart-plus"></i> Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

// Filter menu by category
function filterMenu(category) {
    const menuCards = document.querySelectorAll('.food-card');
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    // Update active button
    filterButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Filter cards
    menuCards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.style.display = 'block';
            setTimeout(() => card.classList.add('visible'), 10);
        } else {
            card.style.display = 'none';
        }
    });
}

// Search food items
function searchFood() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const menuCards = document.querySelectorAll('.food-card');
    
    menuCards.forEach(card => {
        const name = card.querySelector('.food-name').textContent.toLowerCase();
        const description = card.querySelector('.food-description').textContent.toLowerCase();
        
        if (name.includes(searchTerm) || description.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Add to cart function
function addToCart(id, name, price) {
    // Get existing cart from localStorage
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if item already exists
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: id,
            name: name,
            price: price,
            quantity: 1
        });
    }
    
    // Save to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update cart count
    updateCartCount();
    
    // Show notification
    showNotification(`${name} added to cart!`);
}

// Update cart count
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    const cartCountElements = document.querySelectorAll('.cart-count');
    cartCountElements.forEach(element => {
        element.textContent = totalItems;
    });
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 9999;
        animation: slideIn 0.3s;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Show error message
function showError(message) {
    const menuGrid = document.getElementById('menuGrid');
    menuGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 3rem;">
            <i class="fas fa-exclamation-circle" style="font-size: 4rem; color: #e74c3c; margin-bottom: 1rem;"></i>
            <p style="color: var(--text-secondary); font-size: 1.2rem; margin-bottom: 1.5rem;">${message}</p>
            <button class="btn btn-primary" onclick="loadMenuFromDatabase()">
                <i class="fas fa-redo"></i> Try Again
            </button>
        </div>
    `;
}

// Initialize cart count on page load
updateCartCount();
