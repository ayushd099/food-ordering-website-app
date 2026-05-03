// API Base URL (shared across scripts)
if (typeof API_BASE_URL === 'undefined') {
    var API_BASE_URL = 'http://localhost:8080/api';
}

// Cart state
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('user')) || null;
let pendingSignupEmail = null;
let pendingSignupName = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateCartUI();
    updateLoginButton();
});

// ===== CART FUNCTIONS =====
function toggleCart(event) {
    if (event) {
        event.stopPropagation();
        event.preventDefault();
    }
    const cartSidebar = document.getElementById('cartSidebar');
    if (cartSidebar) {
        cartSidebar.classList.toggle('active');
    }
}

function updateCartUI() {
    const cartCount = document.querySelector('.cart-count');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (!cartCount || !cartItems || !cartTotal) return;
    
    // Update count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    // Update items
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-header">
                    <span class="cart-item-name">${item.name}</span>
                    <button class="remove-item" onclick="removeFromCart('${item.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="cart-item-controls">
                    <div class="quantity-controls">
                        <button class="qty-btn" onclick="decreaseQuantity('${item.id}')">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="increaseQuantity('${item.id}')">+</button>
                    </div>
                    <span class="cart-item-price">₹${item.price * item.quantity}</span>
                </div>
            </div>
        `).join('');
    }
    
    // Update total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = `₹${total}`;
    
    // Save to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart(id, name, price) {
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ id, name, price, quantity: 1 });
    }
    
    updateCartUI();
    showNotification('Item added to cart!');
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
}

function increaseQuantity(id) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity++;
        updateCartUI();
    }
}

function decreaseQuantity(id) {
    const item = cart.find(item => item.id === id);
    if (item) {
        if (item.quantity > 1) {
            item.quantity--;
        } else {
            removeFromCart(id);
        }
        updateCartUI();
    }
}

// ===== AUTH FUNCTIONS =====
function openAuthModal() {
    if (currentUser) {
        // User is logged in, show profile or logout
        if (confirm('Do you want to logout?')) {
            logout();
        }
        return;
    }
    
    const modal = document.getElementById('authModal');
    modal.classList.add('active');
}

function closeAuthModal() {
    const modal = document.getElementById('authModal');
    modal.classList.remove('active');
    resetAuthForms();
}

function resetAuthForms() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('otpForm').style.display = 'none';
    document.getElementById('signupForm').style.display = 'none';
    document.getElementById('passwordForm').style.display = 'none';
    document.getElementById('passwordLoginForm').style.display = 'none';
    document.getElementById('authTitle').textContent = 'Login';
}

function switchToSignup() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('passwordLoginForm').style.display = 'none';
    document.getElementById('signupForm').style.display = 'block';
    document.getElementById('authTitle').textContent = 'Sign Up';
}

function switchToLogin() {
    document.getElementById('signupForm').style.display = 'none';
    document.getElementById('passwordForm').style.display = 'none';
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('authTitle').textContent = 'Login';
}

function switchToPasswordLogin() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('passwordLoginForm').style.display = 'block';
    document.getElementById('authTitle').textContent = 'Login with Password';
}

function backToOTPLogin() {
    document.getElementById('passwordLoginForm').style.display = 'none';
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('authTitle').textContent = 'Login';
}

function backToEmail() {
    document.getElementById('otpForm').style.display = 'none';
    document.getElementById('loginForm').style.display = 'block';
}

async function sendOTP() {
    const email = document.getElementById('loginEmail').value;
    
    if (!email) {
        showNotification('Please enter your email', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/send-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });
        
        if (response.ok) {
            document.getElementById('loginForm').style.display = 'none';
            document.getElementById('otpForm').style.display = 'block';
            document.getElementById('otpEmail').textContent = email;
            showNotification('OTP sent to your email!');
        } else {
            showNotification('Failed to send OTP', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error sending OTP', 'error');
    }
}

async function sendSignupOTP() {
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const phoneNumber = document.getElementById('signupPhone').value;
    
    if (!name || !email || !phoneNumber) {
        showNotification('Please fill all fields', 'error');
        return;
    }
    
    // Validate phone number (10 digits)
    if (phoneNumber.length !== 10 || !/^[0-9]{10}$/.test(phoneNumber)) {
        showNotification('Please enter a valid 10-digit phone number', 'error');
        return;
    }
    
    pendingSignupEmail = email;
    pendingSignupName = name;
    
    try {
        const response = await fetch(`${API_BASE_URL}/send-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, name, phoneNumber })
        });
        
        if (response.ok) {
            document.getElementById('signupForm').style.display = 'none';
            document.getElementById('otpForm').style.display = 'block';
            document.getElementById('otpEmail').textContent = email;
            showNotification('OTP sent to your email!');
        } else {
            showNotification('Failed to send OTP', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error sending OTP', 'error');
    }
}

async function verifyOTP() {
    const otp = document.getElementById('otpInput').value;
    const email = document.getElementById('otpEmail').textContent;
    
    if (!otp || otp.length !== 6) {
        showNotification('Please enter valid 6-digit OTP', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/verify-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, otp })
        });
        
        if (response.ok) {
            const data = await response.json();
            
            // Check if this is a signup (new user without password)
            if (pendingSignupEmail && !data.hasPassword) {
                // Show password creation form
                document.getElementById('otpForm').style.display = 'none';
                document.getElementById('passwordForm').style.display = 'block';
                document.getElementById('authTitle').textContent = 'Create Password';
                showNotification('OTP verified! Please create a password');
            } else {
                // Existing user login
                currentUser = data;
                localStorage.setItem('user', JSON.stringify(data));
                
                // Check if user is admin
                if (data.role === 'ADMIN') {
                    window.location.href = 'admin-dashboard.html';
                    return;
                }
                
                closeAuthModal();
                updateLoginButton();
                showNotification('Login successful!');
                pendingSignupEmail = null;
                pendingSignupName = null;
            }
        } else {
            showNotification('Invalid OTP', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error verifying OTP', 'error');
    }
}

async function setPassword() {
    const password = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const email = pendingSignupEmail || document.getElementById('otpEmail').textContent;
    
    if (!password || !confirmPassword) {
        showNotification('Please fill all fields', 'error');
        return;
    }
    
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/set-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        if (response.ok) {
            const data = await response.json();
            currentUser = data;
            localStorage.setItem('user', JSON.stringify(data));
            
            // Check if user is admin
            if (data.role === 'ADMIN') {
                window.location.href = 'admin-dashboard.html';
                return;
            }
            
            closeAuthModal();
            updateLoginButton();
            showNotification('Account created successfully!');
            pendingSignupEmail = null;
            pendingSignupName = null;
            
            // Clear password fields
            document.getElementById('newPassword').value = '';
            document.getElementById('confirmPassword').value = '';
        } else {
            showNotification('Failed to set password', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error setting password', 'error');
    }
}

async function loginWithPassword() {
    const email = document.getElementById('passwordEmail').value;
    const password = document.getElementById('passwordInput').value;
    
    if (!email || !password) {
        showNotification('Please fill all fields', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        if (response.ok) {
            const data = await response.json();
            currentUser = data;
            localStorage.setItem('user', JSON.stringify(data));
            
            // Check if user is admin
            if (data.role === 'ADMIN') {
                window.location.href = 'admin-dashboard.html';
                return;
            }
            
            closeAuthModal();
            updateLoginButton();
            showNotification('Login successful!');
            
            // Clear fields
            document.getElementById('passwordEmail').value = '';
            document.getElementById('passwordInput').value = '';
        } else {
            showNotification('Invalid email or password', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error logging in', 'error');
    }
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        localStorage.removeItem('user');
        updateLoginButton();
        showNotification('Logged out successfully');
        
        // Redirect to home if on protected pages
        const protectedPages = ['profile.html', 'orders.html', 'change-password.html'];
        const currentPage = window.location.pathname.split('/').pop();
        if (protectedPages.includes(currentPage)) {
            window.location.href = 'index.html';
        }
    }
}

function updateLoginButton() {
    const loginBtn = document.querySelector('.btn-login');
    const headerActions = document.querySelector('.header-actions');
    
    if (!loginBtn) return;
    
    if (currentUser) {
        // Remove existing dropdown if any
        const existingDropdown = document.querySelector('.profile-dropdown');
        if (existingDropdown) existingDropdown.remove();
        
        // Create profile dropdown
        loginBtn.textContent = currentUser.name || 'Profile';
        loginBtn.onclick = toggleProfileDropdown;
        
        // Create dropdown menu
        const dropdown = document.createElement('div');
        dropdown.className = 'profile-dropdown';
        dropdown.id = 'profileDropdown';
        dropdown.innerHTML = `
            <a href="profile.html"><i class="fas fa-user"></i> My Profile</a>
            <a href="orders.html"><i class="fas fa-shopping-bag"></i> My Orders</a>
            <a href="change-password.html"><i class="fas fa-key"></i> Change Password</a>
            <a href="#" onclick="logout(); return false;"><i class="fas fa-sign-out-alt"></i> Logout</a>
        `;
        headerActions.appendChild(dropdown);
        
        // Close dropdown when clicking outside
        document.addEventListener('click', closeDropdownOutside);
    } else {
        loginBtn.textContent = 'Login';
        loginBtn.onclick = openAuthModal;
        
        // Remove dropdown if exists
        const existingDropdown = document.querySelector('.profile-dropdown');
        if (existingDropdown) existingDropdown.remove();
        
        document.removeEventListener('click', closeDropdownOutside);
    }
}

function toggleProfileDropdown(e) {
    e.stopPropagation();
    const dropdown = document.getElementById('profileDropdown');
    if (dropdown) {
        dropdown.classList.toggle('show');
    }
}

function closeDropdownOutside(e) {
    const dropdown = document.getElementById('profileDropdown');
    const loginBtn = document.querySelector('.btn-login');
    const cartIcon = document.querySelector('.cart-icon');
    const cartSidebar = document.getElementById('cartSidebar');
    
    // Don't close dropdown if clicking on cart or cart sidebar
    if (cartIcon && (cartIcon.contains(e.target) || (cartSidebar && cartSidebar.contains(e.target)))) {
        return;
    }
    
    if (dropdown && !dropdown.contains(e.target) && e.target !== loginBtn) {
        dropdown.classList.remove('show');
    }
}

// ===== ORDER FUNCTION =====
async function placeOrder() {
    if (!currentUser) {
        showNotification('Please login to place your order', 'error');
        openAuthModal();
        return;
    }
    
    if (cart.length === 0) {
        showNotification('Your cart is empty', 'error');
        return;
    }
    
    // Open checkout modal instead of placing order directly
    openCheckoutModal();
}

// Open checkout modal
function openCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    if (!modal) return;
    
    // Pre-fill name and phone from user data
    if (currentUser) {
        if (currentUser.name) {
            document.getElementById('checkoutName').value = currentUser.name;
        }
        if (currentUser.phoneNumber) {
            document.getElementById('checkoutPhone').value = currentUser.phoneNumber;
            document.getElementById('checkoutPhone').readOnly = true;
        } else {
            // User doesn't have phone number - show message
            showNotification('Please add your phone number in your profile before placing an order', 'error');
            closeCheckoutModal();
            setTimeout(() => {
                window.location.href = 'profile.html';
            }, 2000);
            return;
        }
    }
    
    // Display order summary
    const summaryDiv = document.getElementById('checkoutSummary');
    const itemsTotalDiv = document.getElementById('checkoutItemsTotal');
    const deliveryChargeDiv = document.getElementById('checkoutDeliveryCharge');
    const totalDiv = document.getElementById('checkoutTotal');
    
    const itemsTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    summaryDiv.innerHTML = cart.map(item => `
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span>${item.quantity}x ${item.name}</span>
            <span>₹${item.price * item.quantity}</span>
        </div>
    `).join('');
    
    // Calculate delivery charge
    const deliveryCharge = itemsTotal >= 499 ? 0 : 40;
    const grandTotal = itemsTotal + deliveryCharge;
    
    itemsTotalDiv.textContent = `₹${itemsTotal}`;
    deliveryChargeDiv.textContent = deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`;
    totalDiv.textContent = `₹${grandTotal}`;
    
    // Add event listener for distance input to recalculate on change
    const distanceInput = document.getElementById('checkoutDistance');
    if (distanceInput) {
        distanceInput.addEventListener('input', updateCheckoutTotal);
    }
    
    modal.classList.add('active');
}

// Update checkout total when distance changes
function updateCheckoutTotal() {
    const itemsTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryCharge = itemsTotal >= 499 ? 0 : 40;
    const grandTotal = itemsTotal + deliveryCharge;
    
    document.getElementById('checkoutItemsTotal').textContent = `₹${itemsTotal}`;
    document.getElementById('checkoutDeliveryCharge').textContent = deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`;
    document.getElementById('checkoutTotal').textContent = `₹${grandTotal}`;
}

// Close checkout modal
function closeCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Submit checkout form
async function submitCheckout(event) {
    event.preventDefault();
    
    if (!currentUser) {
        showNotification('Please login first', 'error');
        closeCheckoutModal();
        openAuthModal();
        return;
    }
    
    // Get form values
    const deliveryName = document.getElementById('checkoutName').value.trim();
    const deliveryPhone = document.getElementById('checkoutPhone').value.trim();
    const deliveryAddress = document.getElementById('checkoutAddress').value.trim();
    const landmark = document.getElementById('checkoutLandmark').value.trim();
    const deliveryCity = document.getElementById('checkoutCity').value.trim();
    const deliveryPincode = document.getElementById('checkoutPincode').value.trim();
    const deliveryInstructions = document.getElementById('checkoutInstructions').value.trim();
    const deliveryDistance = parseFloat(document.getElementById('checkoutDistance').value);
    
    // Get payment method
    const paymentMethodRadio = document.querySelector('input[name="paymentMethod"]:checked');
    if (!paymentMethodRadio) {
        showNotification('Please select a payment method', 'error');
        return;
    }
    const paymentMethod = paymentMethodRadio.value;
    
    // Check UPI payment confirmation
    if (paymentMethod === 'UPI' && !upiPaymentConfirmed) {
        showNotification('Please complete UPI payment and click "I Have Paid"', 'error');
        return;
    }
    
    // Validation
    if (!deliveryName || !deliveryPhone || !deliveryAddress || !deliveryCity || !deliveryPincode || !deliveryDistance) {
        showNotification('Please fill all required fields', 'error');
        return;
    }
    
    if (deliveryPhone.length !== 10 || !/^[0-9]{10}$/.test(deliveryPhone)) {
        showNotification('Please enter a valid 10-digit phone number', 'error');
        return;
    }
    
    if (deliveryPincode.length !== 6 || !/^[0-9]{6}$/.test(deliveryPincode)) {
        showNotification('Please enter a valid 6-digit pincode', 'error');
        return;
    }
    
    // Check delivery distance
    if (deliveryDistance > 10) {
        showNotification('Sorry, we currently deliver only within 10 km.', 'error');
        return;
    }
    
    // Calculate charges
    const itemsTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryCharge = itemsTotal >= 499 ? 0 : 40;
    const grandTotal = itemsTotal + deliveryCharge;
    
    // Determine payment status
    // UPI payments now require admin verification, so set to PENDING
    // COD payments remain PENDING until delivery
    const paymentStatus = 'PENDING';
    
    // Combine address with landmark if provided
    const fullAddress = landmark ? `${deliveryAddress}, Near ${landmark}` : deliveryAddress;
    
    try {
        const orderData = {
            userId: currentUser.id,
            items: cart.map(item => ({
                foodName: item.name,
                quantity: item.quantity,
                price: item.price
            })),
            totalPrice: grandTotal,
            itemsTotal: itemsTotal,
            deliveryCharge: deliveryCharge,
            deliveryDistance: deliveryDistance,
            deliveryName: deliveryName,
            deliveryPhone: deliveryPhone,
            deliveryAddress: fullAddress,
            deliveryCity: deliveryCity,
            deliveryPincode: deliveryPincode,
            deliveryInstructions: deliveryInstructions || null,
            paymentMethod: paymentMethod,
            paymentStatus: paymentStatus
        };
        
        const response = await fetch(`${API_BASE_URL}/create-order`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });
        
        if (response.ok) {
            const orderResponse = await response.json();
            
            // Clear cart
            cart = [];
            updateCartUI();
            closeCheckoutModal();
            toggleCart();
            
            // Reset payment confirmation
            upiPaymentConfirmed = false;
            
            // Clear form
            document.getElementById('checkoutForm').reset();
            
            // Show invoice modal
            showInvoiceModal(orderResponse, orderData);
            
            showNotification('Order placed successfully!');
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to place order', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error placing order', 'error');
    }
}

// ===== NOTIFICATION =====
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

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);


// ===== INVOICE FUNCTIONS =====
let currentInvoiceData = null;

function showInvoiceModal(orderResponse, orderData) {
    const modal = document.getElementById('invoiceModal');
    const invoiceContent = document.getElementById('invoiceContent');
    
    // Store invoice data for PDF generation
    currentInvoiceData = {
        orderId: orderResponse.id,
        orderDate: new Date(orderResponse.orderDate),
        customerName: orderData.deliveryName,
        phoneNumber: orderData.deliveryPhone,
        address: `${orderData.deliveryAddress}, ${orderData.deliveryCity} - ${orderData.deliveryPincode}`,
        items: orderData.items,
        itemsTotal: orderData.itemsTotal,
        deliveryCharge: orderData.deliveryCharge,
        grandTotal: orderData.totalPrice,
        paymentMethod: orderData.paymentMethod,
        paymentStatus: orderData.paymentStatus
    };
    
    // Calculate estimated delivery time (default 35 minutes)
    const estimatedTime = new Date(currentInvoiceData.orderDate.getTime() + 35 * 60000);
    
    // Generate invoice HTML
    invoiceContent.innerHTML = `
        <div style="border: 2px solid var(--accent-primary); border-radius: 15px; padding: 2rem; background: var(--bg-primary);">
            <div style="text-align: center; margin-bottom: 2rem; border-bottom: 2px solid var(--accent-primary); padding-bottom: 1rem;">
                <h1 style="color: var(--accent-primary); margin: 0; font-size: 2rem;">
                    <i class="fas fa-pizza-slice"></i> ${RESTAURANT_NAME}
                </h1>
                <p style="margin: 0.5rem 0 0 0; color: var(--text-secondary);">104/335 P Road, Kanpur, India</p>
                <h3 style="margin: 1rem 0 0 0; color: var(--accent-primary);">ORDER INVOICE</h3>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2rem;">
                <div>
                    <p style="margin: 0.5rem 0;"><strong>Order ID:</strong> #${currentInvoiceData.orderId}</p>
                    <p style="margin: 0.5rem 0;"><strong>Order Date:</strong> ${currentInvoiceData.orderDate.toLocaleString()}</p>
                    <p style="margin: 0.5rem 0;"><strong>Estimated Delivery:</strong> ${estimatedTime.toLocaleTimeString()}</p>
                </div>
                <div>
                    <p style="margin: 0.5rem 0;"><strong>Customer Name:</strong> ${currentInvoiceData.customerName}</p>
                    <p style="margin: 0.5rem 0;"><strong>Phone:</strong> ${currentInvoiceData.phoneNumber}</p>
                    <p style="margin: 0.5rem 0;"><strong>Address:</strong> ${currentInvoiceData.address}</p>
                </div>
            </div>
            
            <div style="background: rgba(244, 162, 97, 0.1); padding: 1rem; border-radius: 10px; margin-bottom: 1.5rem;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <p style="margin: 0.25rem 0;"><strong>Payment Method:</strong> <span style="color: var(--accent-primary);">${currentInvoiceData.paymentMethod}</span></p>
                    <p style="margin: 0.25rem 0;"><strong>Payment Status:</strong> <span style="color: ${currentInvoiceData.paymentStatus === 'PAID' ? '#27ae60' : '#f39c12'};">${currentInvoiceData.paymentStatus}</span></p>
                </div>
            </div>
            
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 1.5rem;">
                <thead>
                    <tr style="background: rgba(244, 162, 97, 0.2); border-bottom: 2px solid var(--accent-primary);">
                        <th style="padding: 0.75rem; text-align: left;">Item</th>
                        <th style="padding: 0.75rem; text-align: center;">Qty</th>
                        <th style="padding: 0.75rem; text-align: right;">Price</th>
                        <th style="padding: 0.75rem; text-align: right;">Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${currentInvoiceData.items.map(item => `
                        <tr style="border-bottom: 1px solid rgba(244, 162, 97, 0.2);">
                            <td style="padding: 0.75rem;">${item.foodName}</td>
                            <td style="padding: 0.75rem; text-align: center;">${item.quantity}</td>
                            <td style="padding: 0.75rem; text-align: right;">₹${item.price}</td>
                            <td style="padding: 0.75rem; text-align: right;">₹${item.price * item.quantity}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            
            <div style="border-top: 2px solid var(--accent-primary); padding-top: 1rem;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <span>Items Total:</span>
                    <span>₹${currentInvoiceData.itemsTotal}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <span>Delivery Charge:</span>
                    <span>${currentInvoiceData.deliveryCharge === 0 ? 'FREE' : '₹' + currentInvoiceData.deliveryCharge}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding-top: 0.5rem; border-top: 1px solid rgba(244, 162, 97, 0.3);">
                    <strong style="font-size: 1.2rem;">Grand Total:</strong>
                    <strong style="font-size: 1.2rem; color: var(--accent-primary);">₹${currentInvoiceData.grandTotal}</strong>
                </div>
            </div>
            
            <div style="text-align: center; margin-top: 2rem; padding-top: 1rem; border-top: 1px solid rgba(244, 162, 97, 0.3);">
                <p style="margin: 0; color: var(--text-secondary);">Thank you for ordering from ${RESTAURANT_NAME}!</p>
                <p style="margin: 0.5rem 0 0 0; color: var(--text-secondary); font-size: 0.9rem;">For any queries, contact us at: contact@${RESTAURANT_NAME.toLowerCase()}.com</p>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
}

function closeInvoiceModal() {
    const modal = document.getElementById('invoiceModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function downloadInvoice() {
    if (!currentInvoiceData) {
        showNotification('No invoice data available', 'error');
        return;
    }
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Set font
    doc.setFont('helvetica');
    
    // Header
    doc.setFontSize(24);
    doc.setTextColor(244, 162, 97);
    doc.text(RESTAURANT_NAME, 105, 20, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('104/335 P Road, Kanpur, India', 105, 28, { align: 'center' });
    
    doc.setFontSize(16);
    doc.setTextColor(244, 162, 97);
    doc.text('ORDER INVOICE', 105, 40, { align: 'center' });
    
    // Line separator
    doc.setDrawColor(244, 162, 97);
    doc.setLineWidth(0.5);
    doc.line(20, 45, 190, 45);
    
    // Order details
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    
    let y = 55;
    doc.text(`Order ID: #${currentInvoiceData.orderId}`, 20, y);
    doc.text(`Order Date: ${currentInvoiceData.orderDate.toLocaleString()}`, 20, y + 7);
    
    const estimatedTime = new Date(currentInvoiceData.orderDate.getTime() + 35 * 60000);
    doc.text(`Estimated Delivery: ${estimatedTime.toLocaleTimeString()}`, 20, y + 14);
    
    // Customer details
    doc.text(`Customer: ${currentInvoiceData.customerName}`, 110, y);
    doc.text(`Phone: ${currentInvoiceData.phoneNumber}`, 110, y + 7);
    doc.text(`Address: ${currentInvoiceData.address}`, 110, y + 14, { maxWidth: 80 });
    
    // Payment details
    y += 25;
    doc.setFillColor(244, 162, 97, 0.2);
    doc.rect(20, y, 170, 12, 'F');
    doc.setTextColor(0, 0, 0);
    doc.text(`Payment Method: ${currentInvoiceData.paymentMethod}`, 25, y + 5);
    doc.text(`Payment Status: ${currentInvoiceData.paymentStatus}`, 110, y + 5);
    
    // Items table
    y += 20;
    doc.setFillColor(244, 162, 97);
    doc.rect(20, y, 170, 8, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text('Item', 25, y + 5);
    doc.text('Qty', 120, y + 5);
    doc.text('Price', 145, y + 5);
    doc.text('Total', 170, y + 5);
    
    doc.setTextColor(0, 0, 0);
    y += 12;
    
    currentInvoiceData.items.forEach(item => {
        doc.text(item.foodName, 25, y);
        doc.text(item.quantity.toString(), 125, y);
        doc.text(`₹${item.price}`, 145, y);
        doc.text(`₹${item.price * item.quantity}`, 170, y);
        y += 7;
    });
    
    // Totals
    y += 5;
    doc.setDrawColor(244, 162, 97);
    doc.line(20, y, 190, y);
    y += 8;
    
    doc.text('Items Total:', 120, y);
    doc.text(`₹${currentInvoiceData.itemsTotal}`, 170, y);
    y += 7;
    
    doc.text('Delivery Charge:', 120, y);
    doc.text(currentInvoiceData.deliveryCharge === 0 ? 'FREE' : `₹${currentInvoiceData.deliveryCharge}`, 170, y);
    y += 7;
    
    doc.setLineWidth(0.5);
    doc.line(120, y, 190, y);
    y += 8;
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Grand Total:', 120, y);
    doc.setTextColor(244, 162, 97);
    doc.text(`₹${currentInvoiceData.grandTotal}`, 170, y);
    
    // Footer
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.setFont('helvetica', 'normal');
    doc.text(`Thank you for ordering from ${RESTAURANT_NAME}!`, 105, 270, { align: 'center' });
    doc.text(`For any queries, contact us at: contact@${RESTAURANT_NAME.toLowerCase()}.com`, 105, 277, { align: 'center' });
    
    // Save PDF
    doc.save(`${RESTAURANT_NAME}-Invoice-${currentInvoiceData.orderId}.pdf`);
    showNotification('Invoice downloaded successfully!');
}


// ===== PAYMENT FUNCTIONS =====
let upiPaymentConfirmed = false;

function togglePaymentSection() {
    const upiRadio = document.getElementById('paymentUPI');
    const upiSection = document.getElementById('upiPaymentSection');
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    
    if (upiRadio && upiRadio.checked) {
        upiSection.style.display = 'block';
        placeOrderBtn.style.display = 'none';
        upiPaymentConfirmed = false;
        
        // Update UPI QR code and amount
        updateUPIPayment();
    } else {
        upiSection.style.display = 'none';
        placeOrderBtn.style.display = 'block';
        upiPaymentConfirmed = false;
    }
}

function updateUPIPayment() {
    const itemsTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryCharge = itemsTotal >= 499 ? 0 : 40;
    const grandTotal = itemsTotal + deliveryCharge;
    
    // Update UPI amount display
    const upiAmountElement = document.getElementById('upiAmount');
    if (upiAmountElement) {
        upiAmountElement.textContent = `₹${grandTotal}`;
    }
    
    // Update QR code with amount
    const upiQRCode = document.getElementById('upiQRCode');
    if (upiQRCode) {
        const upiString = `upi://pay?pa=pizzeria@upi&pn=${RESTAURANT_NAME}&am=${grandTotal}`;
        upiQRCode.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiString)}`;
    }
}

function openUPIApp() {
    const itemsTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryCharge = itemsTotal >= 499 ? 0 : 40;
    const grandTotal = itemsTotal + deliveryCharge;
    
    const upiLink = `upi://pay?pa=pizzeria@upi&pn=${RESTAURANT_NAME}&am=${grandTotal}`;
    
    // Try to open UPI app
    window.location.href = upiLink;
    
    showNotification('Opening UPI app... Complete payment and return here');
}

function confirmUPIPayment() {
    if (confirm('Have you completed the payment in your UPI app?')) {
        upiPaymentConfirmed = true;
        document.getElementById('upiPaymentSection').style.display = 'none';
        document.getElementById('placeOrderBtn').style.display = 'block';
        showNotification('Payment confirmed! Click "Place Order" to complete your order.');
    }
}
