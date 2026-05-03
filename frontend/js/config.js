// Restaurant Configuration
const RESTAURANT_NAME = "SAPPHIRE SKY LOUNGE";

// Initialize restaurant name on page load
document.addEventListener('DOMContentLoaded', function() {
    // Update all elements with restaurant-name class
    document.querySelectorAll('.restaurant-name').forEach(el => {
        el.textContent = RESTAURANT_NAME;
    });
    
    // Update page title
    if (document.title.includes('Pizzeria')) {
        document.title = document.title.replace('Pizzeria', RESTAURANT_NAME);
    }
    
    // Update UPI QR codes if they exist
    const upiQRCode = document.getElementById('upiQRCode');
    if (upiQRCode && upiQRCode.src.includes('RESTAURANT_NAME')) {
        upiQRCode.src = upiQRCode.src.replace('RESTAURANT_NAME', RESTAURANT_NAME);
    }
});