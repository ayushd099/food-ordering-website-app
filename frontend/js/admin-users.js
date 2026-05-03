// API Base URL
const API_BASE_URL = 'http://localhost:8080/api';

let allUsers = [];

// Check admin authentication
document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    loadUsers();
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

// Load all users
async function loadUsers() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/users`);
        
        if (response.ok) {
            allUsers = await response.json();
            displayUsers(allUsers);
            updateStats(allUsers);
        } else {
            showError('Failed to load users');
        }
    } catch (error) {
        console.error('Error loading users:', error);
        showError('Error loading users. Please check your connection.');
    }
}

// Display users
function displayUsers(users) {
    const container = document.getElementById('usersContainer');
    
    if (users.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No users found</p>';
        return;
    }
    
    const tableHTML = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Verified</th>
                    <th>Total Orders</th>
                    <th>Registered</th>
                </tr>
            </thead>
            <tbody>
                ${users.map(user => `
                    <tr>
                        <td><strong>#${user.id}</strong></td>
                        <td>${user.name}</td>
                        <td>${user.email}</td>
                        <td>
                            <span class="status-badge ${user.role === 'ADMIN' ? 'status-delivered' : 'status-placed'}">
                                ${user.role}
                            </span>
                        </td>
                        <td>
                            ${user.verified ? 
                                '<i class="fas fa-check-circle" style="color: #2ecc71;"></i>' : 
                                '<i class="fas fa-times-circle" style="color: #e74c3c;"></i>'
                            }
                        </td>
                        <td><strong>${user.totalOrders || 0}</strong></td>
                        <td>${user.createdAt ? formatDate(user.createdAt) : 'N/A'}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    container.innerHTML = tableHTML;
}

// Update stats
function updateStats(users) {
    const totalUsers = users.length;
    const totalAdmins = users.filter(u => u.role === 'ADMIN').length;
    const verifiedUsers = users.filter(u => u.verified).length;
    
    document.getElementById('totalUsers').textContent = totalUsers;
    document.getElementById('totalAdmins').textContent = totalAdmins;
    document.getElementById('verifiedUsers').textContent = verifiedUsers;
}

// Format date
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Show error
function showError(message) {
    const container = document.getElementById('usersContainer');
    container.innerHTML = `
        <div style="text-align: center; padding: 2rem;">
            <i class="fas fa-exclamation-circle" style="font-size: 3rem; color: #e74c3c; margin-bottom: 1rem;"></i>
            <p style="color: var(--text-secondary);">${message}</p>
            <button class="btn btn-primary" onclick="loadUsers()">Try Again</button>
        </div>
    `;
}

// Logout
function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}
