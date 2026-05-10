let cart = JSON.parse(localStorage.getItem('nalou_cart')) || [];

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const cartItem = cart.find(item => item.id === productId);
    if (cartItem) {
        cartItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartCount();
    showNotification(`${product.name} added to cart!`);
}

function saveCart() {
    localStorage.setItem('nalou_cart', JSON.stringify(cart));
}

function updateCartCount() {
    const countElement = document.getElementById('cart-count');
    if (countElement) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        countElement.innerText = totalItems;
    }
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <span class="material-symbols-outlined">check_circle</span>
            <span></span>
        </div>
    `;
    notification.querySelector('span').textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('active');
    }, 10);

    setTimeout(() => {
        notification.classList.remove('active');
        setTimeout(() => notification.remove(), 500);
    }, 3000);
}

// Initialize cart count on load
document.addEventListener('DOMContentLoaded', updateCartCount);
