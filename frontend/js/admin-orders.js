// API Base URL
const API_BASE_URL = 'http://localhost:8080/api';

let allOrders = [];
let currentFilter = 'all';

// Check admin authentication
document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    loadOrders();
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

// Load all orders
async function loadOrders() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/orders`);
        
        if (response.ok) {
            allOrders = await response.json();
            displayOrders(allOrders);
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        showError('Failed to load orders');
    }
}

// Display orders
function displayOrders(orders) {
    const container = document.getElementById('ordersContainer');
    
    if (orders.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No orders found</p>';
        return;
    }
    
    const tableHTML = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Email</th>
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
                        <td><strong>#${order.id}</strong></td>
                        <td>${order.userName || 'N/A'}</td>
                        <td>${order.userEmail || 'N/A'}</td>
                        <td>${order.items.length} items</td>
                        <td><strong>₹${order.totalPrice}</strong></td>
                        <td>${formatDate(order.orderDate)}</td>
                        <td><span class="status-badge status-${order.status.toLowerCase().replace(/ /g, '-')}">${order.status}</span></td>
                        <td>
                            <button class="action-btn btn-view" onclick="viewOrderDetails(${order.id})" title="View Details">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="action-btn btn-edit" onclick="changeOrderStatus(${order.id}, '${order.status}')" title="Change Status">
                                <i class="fas fa-edit"></i>
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    container.innerHTML = tableHTML;
}

// Filter orders
function filterOrders(status) {
    currentFilter = status;
    
    // Update active button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    if (status === 'all') {
        displayOrders(allOrders);
    } else {
        const filtered = allOrders.filter(order => order.status === status);
        displayOrders(filtered);
    }
}

// View order details
function viewOrderDetails(orderId) {
    const order = allOrders.find(o => o.id === orderId);
    if (!order) return;
    
    const itemsList = order.items.map(item => 
        `<div class="popup-item">
            <span>${item.quantity}x ${item.foodName}</span>
            <span>₹${item.price * item.quantity}</span>
        </div>`
    ).join('');
    
    // Delivery details section
    const deliveryDetails = order.deliveryName ? `
        <div style="background: rgba(244, 162, 97, 0.1); padding: 1rem; border-radius: 10px; margin: 1.5rem 0;">
            <h4 style="margin-bottom: 1rem; color: var(--accent-primary);">
                <i class="fas fa-shipping-fast"></i> Delivery Details
            </h4>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div class="popup-info">
                    <label>Name</label>
                    <p>${order.deliveryName || 'N/A'}</p>
                </div>
                <div class="popup-info">
                    <label>Phone</label>
                    <p>${order.deliveryPhone || 'N/A'}</p>
                </div>
                <div class="popup-info" style="grid-column: 1 / -1;">
                    <label>Address</label>
                    <p>${order.deliveryAddress || 'N/A'}</p>
                </div>
                <div class="popup-info">
                    <label>City</label>
                    <p>${order.deliveryCity || 'N/A'}</p>
                </div>
                <div class="popup-info">
                    <label>Pincode</label>
                    <p>${order.deliveryPincode || 'N/A'}</p>
                </div>
                ${order.deliveryInstructions ? `
                <div class="popup-info" style="grid-column: 1 / -1;">
                    <label>Special Instructions</label>
                    <p>${order.deliveryInstructions}</p>
                </div>
                ` : ''}
            </div>
        </div>
    ` : '<p style="color: var(--text-secondary); font-style: italic;">No delivery details available for this order.</p>';
    
    // Payment details section
    const paymentDetails = order.paymentMethod ? `
        <div style="background: rgba(244, 162, 97, 0.1); padding: 1rem; border-radius: 10px; margin: 1.5rem 0;">
            <h4 style="margin-bottom: 1rem; color: var(--accent-primary);">
                <i class="fas fa-credit-card"></i> Payment Information
            </h4>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div class="popup-info">
                    <label>Payment Method</label>
                    <p style="color: var(--accent-primary); font-weight: bold;">${order.paymentMethod}</p>
                </div>
                <div class="popup-info">
                    <label>Payment Status</label>
                    <p style="color: ${order.paymentStatus === 'PAID' ? '#27ae60' : '#f39c12'}; font-weight: bold;">${order.paymentStatus}</p>
                </div>
            </div>
            ${order.paymentMethod === 'UPI' && order.paymentStatus === 'PENDING' ? `
                <button class="btn btn-primary" style="width: 100%; margin-top: 1rem;" onclick="verifyPayment(${order.id})">
                    <i class="fas fa-check-circle"></i> Verify Payment
                </button>
            ` : ''}
        </div>
    ` : '';
    
    const detailsHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
            <div class="popup-info">
                <label>Order ID</label>
                <p>#${order.id}</p>
            </div>
            <div class="popup-info">
                <label>Status</label>
                <p><span class="status-badge status-${order.status.toLowerCase().replace(/ /g, '-')}">${order.status}</span></p>
            </div>
            <div class="popup-info">
                <label>Customer Name</label>
                <p>${order.userName || 'N/A'}</p>
            </div>
            <div class="popup-info">
                <label>Email</label>
                <p>${order.userEmail || 'N/A'}</p>
            </div>
            <div class="popup-info">
                <label>Order Date</label>
                <p>${formatDate(order.orderDate)}</p>
            </div>
            <div class="popup-info">
                <label>Total Price</label>
                <p style="font-size: 1.3rem; color: var(--accent-primary);">₹${order.totalPrice}</p>
            </div>
        </div>
        
        ${deliveryDetails}
        
        ${paymentDetails}
        
        <div class="popup-items">
            <h4>Items Ordered:</h4>
            ${itemsList}
        </div>
        
        <div style="margin-top: 1.5rem;">
            <label style="display: block; margin-bottom: 0.5rem; color: var(--text-secondary);">Change Status:</label>
            <select id="statusSelect" class="form-control" style="width: 100%; padding: 0.8rem; background: rgba(255,255,255,0.05); border: 1px solid rgba(244,162,97,0.3); border-radius: 10px; color: var(--text-primary);">
                <option value="Placed" ${order.status === 'Placed' ? 'selected' : ''}>Placed</option>
                <option value="Preparing" ${order.status === 'Preparing' ? 'selected' : ''}>Preparing</option>
                <option value="Out for Delivery" ${order.status === 'Out for Delivery' ? 'selected' : ''}>Out for Delivery</option>
                <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                <option value="Cancelled" ${order.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
            </select>
            <button class="btn btn-primary" style="width: 100%; margin-top: 1rem;" onclick="updateOrderStatus(${order.id})">
                Update Status
            </button>
        </div>
        
        <div style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid rgba(244,162,97,0.3);">
            <h4 style="margin-bottom: 1rem; color: var(--accent-primary);">
                <i class="fas fa-clock"></i> Estimated Delivery Time
            </h4>
            ${order.estimatedDeliveryTime ? `
                <p style="color: var(--text-secondary); margin-bottom: 1rem;">
                    Current Estimate: <strong style="color: var(--accent-primary);">${order.estimatedDeliveryTime}</strong>
                </p>
            ` : ''}
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div>
                    <label style="display: block; margin-bottom: 0.5rem; color: var(--text-secondary);">Preparation Time (min)</label>
                    <input type="number" id="preparationTime" class="form-control" placeholder="e.g., 20" min="0" value="${order.preparationTime || ''}" style="width: 100%; padding: 0.8rem; background: rgba(255,255,255,0.05); border: 1px solid rgba(244,162,97,0.3); border-radius: 10px; color: var(--text-primary);">
                </div>
                <div>
                    <label style="display: block; margin-bottom: 0.5rem; color: var(--text-secondary);">Delivery Time (min)</label>
                    <input type="number" id="deliveryTime" class="form-control" placeholder="e.g., 15" min="0" value="${order.deliveryTime || ''}" style="width: 100%; padding: 0.8rem; background: rgba(255,255,255,0.05); border: 1px solid rgba(244,162,97,0.3); border-radius: 10px; color: var(--text-primary);">
                </div>
            </div>
            <button class="btn btn-secondary" style="width: 100%; margin-top: 1rem;" onclick="updateDeliveryTime(${order.id})">
                Set Delivery Time
            </button>
        </div>
    `;
    
    document.getElementById('orderDetailsBody').innerHTML = detailsHTML;
    document.getElementById('orderDetailsModal').classList.add('show');
}

// Change order status (quick action)
async function changeOrderStatus(orderId, currentStatus) {
    const statuses = ['Placed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];
    const currentIndex = statuses.indexOf(currentStatus);
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];
    
    if (confirm(`Change order #${orderId} status to "${nextStatus}"?`)) {
        await updateStatus(orderId, nextStatus);
    }
}

// Update order status
async function updateOrderStatus(orderId) {
    const newStatus = document.getElementById('statusSelect').value;
    await updateStatus(orderId, newStatus);
    closeOrderModal();
}

// Update status API call
async function updateStatus(orderId, status) {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/order/${orderId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        
        if (response.ok) {
            showNotification('Order status updated successfully!');
            loadOrders(); // Reload orders
        } else {
            showNotification('Failed to update order status', 'error');
        }
    } catch (error) {
        console.error('Error updating status:', error);
        showNotification('Error updating order status', 'error');
    }
}

// Close order modal
function closeOrderModal() {
    document.getElementById('orderDetailsModal').classList.remove('show');
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Show error
function showError(message) {
    const container = document.getElementById('ordersContainer');
    container.innerHTML = `
        <div style="text-align: center; padding: 2rem;">
            <i class="fas fa-exclamation-circle" style="font-size: 3rem; color: #e74c3c; margin-bottom: 1rem;"></i>
            <p style="color: var(--text-secondary);">${message}</p>
            <button class="btn btn-primary" onclick="loadOrders()">Try Again</button>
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
        background: ${type === 'error' ? '#e74c3c' : '#27ae60'};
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

// Logout
function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}


// Update estimated delivery time
async function updateDeliveryTime(orderId) {
    const preparationTime = parseInt(document.getElementById('preparationTime').value);
    const deliveryTime = parseInt(document.getElementById('deliveryTime').value);
    
    if (!preparationTime || !deliveryTime) {
        showNotification('Please enter both preparation and delivery times', 'error');
        return;
    }
    
    if (preparationTime < 0 || deliveryTime < 0) {
        showNotification('Times must be positive numbers', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/order/${orderId}/delivery-time`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ preparationTime, deliveryTime })
        });
        
        if (response.ok) {
            const data = await response.json();
            showNotification(`Delivery time set to ${data.estimatedDeliveryTime}!`);
            loadOrders(); // Reload orders
            closeOrderModal();
        } else {
            showNotification('Failed to update delivery time', 'error');
        }
    } catch (error) {
        console.error('Error updating delivery time:', error);
        showNotification('Error updating delivery time', 'error');
    }
}


// Verify UPI payment
async function verifyPayment(orderId) {
    if (!confirm('Confirm that you have verified the UPI payment for this order?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/verify-payment/${orderId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' }
        });
        
        if (response.ok) {
            showNotification('Payment verified successfully!');
            loadOrders(); // Reload orders
            closeOrderModal();
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to verify payment', 'error');
        }
    } catch (error) {
        console.error('Error verifying payment:', error);
        showNotification('Error verifying payment', 'error');
    }
}
