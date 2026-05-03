// API Base URL
const API_BASE_URL = 'http://localhost:8080/api';

// Check admin authentication
document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    loadDashboardStats();
    loadRecentOrders();
    startOrderPolling();
});

// Check if user is admin
function checkAdminAuth() {
    const currentUser = JSON.parse(localStorage.getItem('user'));
    
    if (!currentUser || currentUser.role !== 'ADMIN') {
        window.location.href = 'index.html';
        return;
    }
    
    document.getElementById('adminName').textContent = currentUser.name;
}

// Load dashboard statistics
async function loadDashboardStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/stats`);
        
        if (response.ok) {
            const stats = await response.json();
            
            document.getElementById('totalOrders').textContent = stats.totalOrders;
            document.getElementById('todayOrders').textContent = stats.todayOrders;
            document.getElementById('totalRevenue').textContent = `₹${stats.totalRevenue.toFixed(2)}`;
            document.getElementById('pendingOrders').textContent = stats.pendingOrders;
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load recent orders
async function loadRecentOrders() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/orders`);
        
        if (response.ok) {
            const orders = await response.json();
            displayRecentOrders(orders.slice(0, 10)); // Show last 10 orders
        }
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

// Display recent orders
function displayRecentOrders(orders) {
    const container = document.getElementById('recentOrdersContainer');
    
    if (orders.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No orders yet</p>';
        return;
    }
    
    const tableHTML = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${orders.map(order => `
                    <tr>
                        <td>#${order.id}</td>
                        <td>${order.userName || 'N/A'}</td>
                        <td>${order.items.length} items</td>
                        <td>₹${order.totalPrice}</td>
                        <td>${new Date(order.orderDate).toLocaleDateString()}</td>
                        <td><span class="status-badge status-${order.status.toLowerCase().replace(/ /g, '-')}">${order.status}</span></td>
                        <td>
                            <button class="action-btn btn-view" onclick="viewOrder(${order.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    container.innerHTML = tableHTML;
}

// View order details
function viewOrder(orderId) {
    window.location.href = `admin-orders.html?orderId=${orderId}`;
}

// Order polling for new orders
let lastOrderCount = 0;
let pollingInterval;

function startOrderPolling() {
    // Poll every 10 seconds
    pollingInterval = setInterval(checkForNewOrders, 10000);
}

async function checkForNewOrders() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/orders`);
        
        if (response.ok) {
            const orders = await response.json();
            
            if (lastOrderCount === 0) {
                lastOrderCount = orders.length;
                return;
            }
            
            if (orders.length > lastOrderCount) {
                // New order detected
                const newOrder = orders[0]; // Most recent order
                showNewOrderPopup(newOrder);
                lastOrderCount = orders.length;
                
                // Refresh stats and orders
                loadDashboardStats();
                loadRecentOrders();
            }
        }
    } catch (error) {
        console.error('Error checking for new orders:', error);
    }
}

// Show new order popup
function showNewOrderPopup(order) {
    const popup = document.getElementById('orderPopup');
    const popupBody = document.getElementById('popupBody');
    
    const itemsList = order.items.map(item => 
        `<div class="popup-item">
            <span>${item.quantity}x ${item.foodName}</span>
            <span>₹${item.price * item.quantity}</span>
        </div>`
    ).join('');
    
    // Delivery details section
    const deliveryDetails = order.deliveryName ? `
        <div class="popup-info" style="background: rgba(244, 162, 97, 0.1); padding: 1rem; border-radius: 10px; margin-top: 1rem;">
            <h4 style="margin-bottom: 0.5rem; color: var(--accent-primary);">
                <i class="fas fa-shipping-fast"></i> Delivery Details
            </h4>
            <p><strong>Name:</strong> ${order.deliveryName}</p>
            <p><strong>Phone:</strong> ${order.deliveryPhone}</p>
            <p><strong>Address:</strong> ${order.deliveryAddress}</p>
            <p><strong>City:</strong> ${order.deliveryCity}, ${order.deliveryPincode}</p>
            ${order.deliveryInstructions ? `<p><strong>Instructions:</strong> ${order.deliveryInstructions}</p>` : ''}
        </div>
    ` : '';
    
    popupBody.innerHTML = `
        <div class="popup-info">
            <label>Customer Name</label>
            <p>${order.userName || 'N/A'}</p>
        </div>
        <div class="popup-info">
            <label>Email</label>
            <p>${order.userEmail || 'N/A'}</p>
        </div>
        ${deliveryDetails}
        <div class="popup-items">
            <h4>Items Ordered:</h4>
            ${itemsList}
        </div>
        <div class="popup-info" style="margin-top: 1rem;">
            <label>Total Price</label>
            <p style="font-size: 1.5rem; color: var(--accent-primary);">₹${order.totalPrice}</p>
        </div>
    `;
    
    popup.classList.add('show');
    
    // Play notification sound (optional)
    playNotificationSound();
    
    // Store order ID for view button
    window.currentPopupOrderId = order.id;
}

// Close popup
function closePopup() {
    const popup = document.getElementById('orderPopup');
    popup.classList.remove('show');
}

// View order details from popup
function viewOrderDetails() {
    if (window.currentPopupOrderId) {
        window.location.href = `admin-orders.html?orderId=${window.currentPopupOrderId}`;
    }
}

// Play notification sound
function playNotificationSound() {
    // Create a simple beep sound
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

// Logout
function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}
