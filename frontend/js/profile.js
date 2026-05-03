// API Base URL (shared across scripts)
if (typeof API_BASE_URL === 'undefined') {
    var API_BASE_URL = 'http://localhost:8080/api';
}

// Load profile on page load
document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
});

// Load user profile
function loadProfile() {
    const currentUser = JSON.parse(localStorage.getItem('user'));
    const profileContainer = document.getElementById('profileContainer');
    
    if (!currentUser) {
        profileContainer.innerHTML = `
            <div class="empty-orders">
                <i class="fas fa-user-lock"></i>
                <h3>Please Login</h3>
                <p>You need to login to view your profile</p>
                <button class="btn btn-primary" onclick="window.location.href='index.html'">Go to Home</button>
            </div>
        `;
        return;
    }
    
    // Display profile information
    profileContainer.innerHTML = `
        <div class="order-card fade-in visible">
            <div class="profile-header">
                <div class="profile-avatar">
                    <i class="fas fa-user-circle"></i>
                </div>
                <h2>${currentUser.name}</h2>
            </div>
            
            <div class="profile-info">
                <div class="profile-info-item">
                    <div class="info-label">
                        <i class="fas fa-envelope"></i>
                        <span>Email</span>
                    </div>
                    <div class="info-value">${currentUser.email}</div>
                </div>
                
                <div class="profile-info-item">
                    <div class="info-label">
                        <i class="fas fa-phone"></i>
                        <span>Phone Number</span>
                    </div>
                    <div class="info-value">
                        ${currentUser.phoneNumber ? currentUser.phoneNumber : '<span style="color: #e74c3c;">Not set - Add your phone number for checkout</span>'}
                    </div>
                </div>
                
                <div class="profile-info-item">
                    <div class="info-label">
                        <i class="fas fa-check-circle"></i>
                        <span>Account Status</span>
                    </div>
                    <div class="info-value">
                        <span class="status-badge ${currentUser.verified ? 'status-delivered' : 'status-placed'}">
                            ${currentUser.verified ? 'Verified' : 'Not Verified'}
                        </span>
                    </div>
                </div>
                
                <div class="profile-info-item">
                    <div class="info-label">
                        <i class="fas fa-key"></i>
                        <span>Password</span>
                    </div>
                    <div class="info-value">
                        ${currentUser.hasPassword ? '••••••••' : 'Not Set'}
                    </div>
                </div>
            </div>
            
            <div class="profile-actions">
                <button class="btn btn-primary" onclick="showPhoneUpdateForm()">
                    <i class="fas fa-phone"></i> ${currentUser.phoneNumber ? 'Update Phone Number' : 'Add Phone Number'}
                </button>
                <a href="change-password.html" class="btn btn-primary">
                    <i class="fas fa-key"></i> Change Password
                </a>
                <a href="orders.html" class="btn btn-secondary">
                    <i class="fas fa-shopping-bag"></i> View Orders
                </a>
            </div>
        </div>
        
        <!-- Phone Update Form (hidden by default) -->
        <div id="phoneUpdateForm" class="order-card fade-in" style="display: none; margin-top: 2rem;">
            <h3>${currentUser.phoneNumber ? 'Update Phone Number' : 'Add Phone Number'}</h3>
            <div class="form-group">
                <label>Phone Number</label>
                <input type="tel" id="newPhoneNumber" placeholder="Enter 10-digit phone number" maxlength="10" value="${currentUser.phoneNumber || ''}">
            </div>
            <div style="display: flex; gap: 1rem;">
                <button class="btn btn-primary" onclick="updatePhoneNumber()">Save</button>
                <button class="btn btn-secondary" onclick="hidePhoneUpdateForm()">Cancel</button>
            </div>
        </div>
    `;
}

function showPhoneUpdateForm() {
    document.getElementById('phoneUpdateForm').style.display = 'block';
    document.getElementById('newPhoneNumber').focus();
}

function hidePhoneUpdateForm() {
    document.getElementById('phoneUpdateForm').style.display = 'none';
}

async function updatePhoneNumber() {
    const phoneNumber = document.getElementById('newPhoneNumber').value.trim();
    const currentUser = JSON.parse(localStorage.getItem('user'));
    
    if (!phoneNumber) {
        showNotification('Please enter a phone number', 'error');
        return;
    }
    
    // Validate phone number (10 digits)
    if (phoneNumber.length !== 10 || !/^[0-9]{10}$/.test(phoneNumber)) {
        showNotification('Please enter a valid 10-digit phone number', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/update-phone`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                email: currentUser.email, 
                phoneNumber: phoneNumber 
            })
        });
        
        if (response.ok) {
            const data = await response.json();
            
            // Update local storage
            currentUser.phoneNumber = data.phoneNumber;
            localStorage.setItem('user', JSON.stringify(currentUser));
            
            showNotification('Phone number updated successfully!');
            hidePhoneUpdateForm();
            loadProfile(); // Reload profile to show updated info
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to update phone number', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error updating phone number', 'error');
    }
}

function showNotification(message, type = 'success') {
    // Create notification element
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
