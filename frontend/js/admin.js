// API Base URL
const API_BASE_URL = 'http://localhost:8080/api';

// Initialize admin panel
document.addEventListener('DOMContentLoaded', () => {
    loadOrders();
});

// Load all orders
async function loadOrders() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/orders`);
        
        if (response.ok) {
            const orders = await response.json();
            displayOrders(orders);
            updateStats(orders);
        } else {
            console.error('Failed to load orders');
        }
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

// Display orders in table
function displayOrders(orders) {
    const tableBody = document.getElementById('ordersTableBody');
    
    if (orders.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="no-orders">No orders yet</td></tr>';
        return;
    }
    
    tableBody.innerHTML = orders.map(order => {
        const itemsList = order.items.map(item => 
            `${item.foodName} (x${item.quantity})`
        ).join(', ');
        
        const orderDate = new Date(order.orderDate).toLocaleString();
        
        return `
            <tr>
                <td>#${order.id}</td>
                <td>${order.userName || order.userEmail}</td>
                <td>${itemsList}</td>
                <td>₹${order.totalPrice}</td>
                <td>${orderDate}</td>
            </tr>
        `;
    }).join('');
}

// Update statistics
function updateStats(orders) {
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalPrice, 0);
    
    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('totalRevenue').textContent = `₹${totalRevenue}`;
}

// Logout function
function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}
