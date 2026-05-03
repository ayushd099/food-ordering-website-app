// API Base URL
const API_BASE_URL = 'http://localhost:8080/api';

// Check admin authentication
document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    loadProfile();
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

// Load profile information
function loadProfile() {
    const currentUser = JSON.parse(localStorage.getItem('user'));
    
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }
    
    // Display profile information
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('profileEmailDetail').textContent = currentUser.email;
    document.getElementById('profileVerified').textContent = currentUser.verified ? 'Verified' : 'Not Verified';
    document.getElementById('profilePassword').textContent = currentUser.hasPassword ? '••••••••' : 'Not Set';
    
    // Show appropriate form based on password status
    const setPasswordForm = document.getElementById('setPasswordForm');
    const changePasswordForm = document.getElementById('changePasswordForm');
    const formTitle = document.getElementById('passwordFormTitle');
    const formDescription = document.getElementById('passwordFormDescription');
    
    if (currentUser.hasPassword) {
        // User has password - show change password form
        formTitle.textContent = 'Change Password';
        formDescription.textContent = 'Update your admin password';
        changePasswordForm.style.display = 'block';
        setPasswordForm.style.display = 'none';
    } else {
        // User doesn't have password - show set password form
        formTitle.textContent = 'Set Password';
        formDescription.textContent = 'Set your admin password for secure login';
        setPasswordForm.style.display = 'block';
        changePasswordForm.style.display = 'none';
    }
}

// Set password (first time)
async function setPassword(event) {
    event.preventDefault();
    
    const currentUser = JSON.parse(localStorage.getItem('user'));
    if (!currentUser) {
        showNotification('Please login first', 'error');
        window.location.href = 'index.html';
        return;
    }
    
    const newPassword = document.getElementById('setNewPassword').value;
    const confirmPassword = document.getElementById('setConfirmPassword').value;
    
    // Validation
    if (newPassword.length < 6) {
        showNotification('Password must be at least 6 characters', 'error');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/set-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: currentUser.email,
                password: newPassword
            })
        });
        
        if (response.ok) {
            showNotification('Password set successfully!');
            
            // Update user object in localStorage
            currentUser.hasPassword = true;
            localStorage.setItem('user', JSON.stringify(currentUser));
            
            // Clear form and reload profile
            document.getElementById('setPasswordForm').reset();
            loadProfile();
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to set password', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error setting password', 'error');
    }
}

// Change password
async function changePassword(event) {
    event.preventDefault();
    
    const currentUser = JSON.parse(localStorage.getItem('user'));
    if (!currentUser) {
        showNotification('Please login first', 'error');
        window.location.href = 'index.html';
        return;
    }
    
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Validation
    if (newPassword.length < 6) {
        showNotification('New password must be at least 6 characters', 'error');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        showNotification('New passwords do not match', 'error');
        return;
    }
    
    if (currentPassword === newPassword) {
        showNotification('New password must be different from current password', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/change-password`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: currentUser.email,
                currentPassword: currentPassword,
                newPassword: newPassword
            })
        });
        
        if (response.ok) {
            showNotification('Password changed successfully!');
            
            // Clear form
            document.getElementById('changePasswordForm').reset();
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to change password', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error changing password', 'error');
    }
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
