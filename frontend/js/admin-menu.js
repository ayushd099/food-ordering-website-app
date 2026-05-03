// API Base URL
const API_BASE_URL = 'http://localhost:8080/api';

let allMenuItems = [];
let editingItemId = null;

// Check admin authentication
document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    loadMenuItems();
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

// Load all menu items
async function loadMenuItems() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/menu`);
        
        if (response.ok) {
            allMenuItems = await response.json();
            displayMenuItems(allMenuItems);
        } else {
            showError('Failed to load menu items');
        }
    } catch (error) {
        console.error('Error loading menu items:', error);
        showError('Error loading menu items. Please check your connection.');
    }
}

// Display menu items
function displayMenuItems(items) {
    const container = document.getElementById('menuContainer');
    
    if (items.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No menu items yet. Click "Add Menu Item" to create one.</p>';
        return;
    }
    
    const tableHTML = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Description</th>
                    <th>Price</th>
                    <th>Category</th>
                    <th>Available</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${items.map(item => `
                    <tr>
                        <td>
                            ${item.imageUrl ? 
                                `<img src="${item.imageUrl}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;">` : 
                                '<div style="width: 60px; height: 60px; background: rgba(244,162,97,0.2); border-radius: 8px; display: flex; align-items: center; justify-content: center;"><i class="fas fa-image" style="color: var(--accent-primary);"></i></div>'
                            }
                        </td>
                        <td><strong>${item.name}</strong></td>
                        <td style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${item.description || 'N/A'}</td>
                        <td><strong>₹${item.price}</strong></td>
                        <td><span class="status-badge status-placed">${item.category}</span></td>
                        <td>
                            <label class="toggle-switch">
                                <input type="checkbox" ${item.available ? 'checked' : ''} onchange="toggleAvailability(${item.id}, this.checked)">
                                <span class="toggle-slider"></span>
                            </label>
                        </td>
                        <td>
                            <button class="action-btn btn-edit" onclick="editMenuItem(${item.id})" title="Edit">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="action-btn btn-delete" onclick="deleteMenuItem(${item.id})" title="Delete">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    container.innerHTML = tableHTML;
}

// Open add menu modal
function openAddMenuModal() {
    editingItemId = null;
    document.getElementById('modalTitle').textContent = 'Add Menu Item';
    document.getElementById('menuForm').reset();
    document.getElementById('menuItemId').value = '';
    document.getElementById('menuModal').classList.add('show');
}

// Edit menu item
function editMenuItem(id) {
    const item = allMenuItems.find(i => i.id === id);
    if (!item) return;
    
    editingItemId = id;
    document.getElementById('modalTitle').textContent = 'Edit Menu Item';
    document.getElementById('menuItemId').value = item.id;
    document.getElementById('menuName').value = item.name;
    document.getElementById('menuDescription').value = item.description || '';
    document.getElementById('menuPrice').value = item.price;
    document.getElementById('menuCategory').value = item.category;
    document.getElementById('menuImageUrl').value = item.imageUrl || '';
    document.getElementById('menuAvailable').checked = item.available;
    
    document.getElementById('menuModal').classList.add('show');
}

// Save menu item (add or update)
async function saveMenuItem(event) {
    event.preventDefault();
    
    const itemData = {
        name: document.getElementById('menuName').value,
        description: document.getElementById('menuDescription').value,
        price: parseFloat(document.getElementById('menuPrice').value),
        category: document.getElementById('menuCategory').value,
        imageUrl: document.getElementById('menuImageUrl').value,
        available: document.getElementById('menuAvailable').checked
    };
    
    try {
        let response;
        
        if (editingItemId) {
            // Update existing item
            response = await fetch(`${API_BASE_URL}/admin/menu/${editingItemId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(itemData)
            });
        } else {
            // Create new item
            response = await fetch(`${API_BASE_URL}/admin/menu`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(itemData)
            });
        }
        
        if (response.ok) {
            showNotification(editingItemId ? 'Menu item updated successfully!' : 'Menu item added successfully!');
            closeMenuModal();
            loadMenuItems(); // Reload menu
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to save menu item', 'error');
        }
    } catch (error) {
        console.error('Error saving menu item:', error);
        showNotification('Error saving menu item', 'error');
    }
}

// Delete menu item
async function deleteMenuItem(id) {
    if (!confirm('Are you sure you want to delete this menu item?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/menu/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Menu item deleted successfully!');
            loadMenuItems(); // Reload menu
        } else {
            showNotification('Failed to delete menu item', 'error');
        }
    } catch (error) {
        console.error('Error deleting menu item:', error);
        showNotification('Error deleting menu item', 'error');
    }
}

// Toggle availability
async function toggleAvailability(id, available) {
    const item = allMenuItems.find(i => i.id === id);
    if (!item) return;
    
    const itemData = {
        name: item.name,
        description: item.description,
        price: item.price,
        category: item.category,
        imageUrl: item.imageUrl,
        available: available
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/menu/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(itemData)
        });
        
        if (response.ok) {
            showNotification(`Menu item ${available ? 'enabled' : 'disabled'} successfully!`);
            loadMenuItems(); // Reload menu
        } else {
            showNotification('Failed to update availability', 'error');
            // Revert checkbox
            event.target.checked = !available;
        }
    } catch (error) {
        console.error('Error updating availability:', error);
        showNotification('Error updating availability', 'error');
        // Revert checkbox
        event.target.checked = !available;
    }
}

// Close menu modal
function closeMenuModal() {
    document.getElementById('menuModal').classList.remove('show');
    editingItemId = null;
}

// Show error
function showError(message) {
    const container = document.getElementById('menuContainer');
    container.innerHTML = `
        <div style="text-align: center; padding: 2rem;">
            <i class="fas fa-exclamation-circle" style="font-size: 3rem; color: #e74c3c; margin-bottom: 1rem;"></i>
            <p style="color: var(--text-secondary);">${message}</p>
            <button class="btn btn-primary" onclick="loadMenuItems()">Try Again</button>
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
