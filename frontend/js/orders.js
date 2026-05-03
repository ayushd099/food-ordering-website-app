// API Base URL (shared across scripts)
if (typeof API_BASE_URL === 'undefined') {
    var API_BASE_URL = 'http://localhost:8080/api';
}

// Load orders on page load
document.addEventListener('DOMContentLoaded', () => {
    loadUserOrders();
});

// Load user orders
async function loadUserOrders() {
    const currentUser = JSON.parse(localStorage.getItem('user'));
    const ordersContainer = document.getElementById('ordersContainer');
    
    // Check if user is logged in
    if (!currentUser) {
        ordersContainer.innerHTML = `
            <div class="empty-orders">
                <i class="fas fa-user-lock"></i>
                <h3>Please Login</h3>
                <p>You need to login to view your orders</p>
                <button class="btn btn-primary" onclick="openAuthModal()">Login Now</button>
            </div>
        `;
        return;
    }
    
    // Debug: Log user info
    console.log('Current user:', currentUser);
    console.log('Fetching orders for user ID:', currentUser.id);
    
    try {
        const url = `${API_BASE_URL}/orders/user/${currentUser.id}`;
        console.log('Fetching from URL:', url);
        
        const response = await fetch(url);
        console.log('Response status:', response.status);
        
        if (response.ok) {
            const orders = await response.json();
            console.log('Orders received:', orders);
            displayOrders(orders);
        } else {
            const errorText = await response.text();
            console.error('Error response:', errorText);
            showError('Failed to load orders. Please try again.');
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        showError('Error loading orders. Please check your connection and try again.');
    }
}

// Display orders
function displayOrders(orders) {
    const ordersContainer = document.getElementById('ordersContainer');
    
    if (orders.length === 0) {
        ordersContainer.innerHTML = `
            <div class="empty-orders">
                <i class="fas fa-shopping-bag"></i>
                <h3>No Orders Yet</h3>
                <p>You haven't placed any orders yet. Start ordering delicious food!</p>
                <a href="menu.html" class="btn btn-primary">Browse Menu</a>
            </div>
        `;
        return;
    }
    
    ordersContainer.innerHTML = orders.map(order => {
        const orderDate = new Date(order.orderDate).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const itemsList = order.items.map(item => 
            `<div class="order-item-row">
                <span class="item-name">${item.quantity}x ${item.foodName}</span>
                <span class="item-price">₹${item.price * item.quantity}</span>
            </div>`
        ).join('');
        
        // Delivery details section
        const deliveryDetails = order.deliveryName ? `
            <div class="order-delivery-details">
                <h4><i class="fas fa-shipping-fast"></i> Delivery Details</h4>
                <p><strong>Name:</strong> ${order.deliveryName}</p>
                <p><strong>Phone:</strong> ${order.deliveryPhone}</p>
                <p><strong>Address:</strong> ${order.deliveryAddress}</p>
                <p><strong>City:</strong> ${order.deliveryCity}, ${order.deliveryPincode}</p>
                ${order.deliveryInstructions ? `<p><strong>Instructions:</strong> ${order.deliveryInstructions}</p>` : ''}
            </div>
        ` : '';
        
        return `
            <div class="order-card fade-in">
                <div class="order-header">
                    <div class="order-id">
                        <i class="fas fa-receipt"></i>
                        <span>Order #${order.id}</span>
                    </div>
                    <div class="order-status status-${order.status.toLowerCase()}">
                        <i class="fas fa-circle"></i>
                        ${order.status}
                    </div>
                </div>
                
                <div class="order-date">
                    <i class="fas fa-calendar-alt"></i>
                    ${orderDate}
                </div>
                
                ${order.estimatedDeliveryTime ? `
                <div style="background: rgba(244, 162, 97, 0.1); padding: 0.75rem; border-radius: 8px; margin: 1rem 0;">
                    <i class="fas fa-clock" style="color: var(--accent-primary);"></i>
                    <strong style="color: var(--accent-primary);">Estimated Delivery:</strong> ${order.estimatedDeliveryTime}
                </div>
                ` : ''}
                
                <div class="order-items">
                    <h4>Items Ordered:</h4>
                    ${itemsList}
                </div>
                
                ${deliveryDetails}
                
                <div class="order-footer">
                    <div class="order-total">
                        <span>Total Amount:</span>
                        <span class="total-price">₹${order.totalPrice}</span>
                    </div>
                    <button class="btn btn-secondary btn-sm" onclick="reorder(${order.id})">
                        <i class="fas fa-redo"></i> Reorder
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    // Trigger fade-in animation
    setTimeout(() => {
        document.querySelectorAll('.order-card').forEach(card => {
            card.classList.add('visible');
        });
    }, 100);
}

// Reorder function
function reorder(orderId) {
    showNotification('Reorder feature coming soon!', 'info');
}

// Show error message
function showError(message) {
    const ordersContainer = document.getElementById('ordersContainer');
    ordersContainer.innerHTML = `
        <div class="empty-orders">
            <i class="fas fa-exclamation-circle"></i>
            <h3>Error</h3>
            <p>${message}</p>
            <button class="btn btn-primary" onclick="loadUserOrders()">Try Again</button>
        </div>
    `;
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'error' ? '#e74c3c' : type === 'info' ? '#3498db' : '#27ae60'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 9999;
        animation: slideIn 0.3s;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}
