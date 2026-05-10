document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initLoadingScreen();
    initNewsletterForm();
    initContactForm();
    initSmoothScrolling();
    initSearchOverlay();
    initTestimonialSlider();
    initHomeProducts();
    initShopProducts();
    initWishlistBadge();
});

function initMobileMenu() {
    const mobileToggle = document.getElementById('mobile-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (!mobileToggle || !navLinks) return;

    mobileToggle.addEventListener('click', () => {
        mobileToggle.classList.toggle('active');
        navLinks.classList.toggle('active');
        document.body.classList.toggle('menu-open', navLinks.classList.contains('active'));

        // Toggle hamburger icon between menu and close
        const icon = mobileToggle.querySelector('.hamburger-icon');
        if (icon) {
            icon.textContent = navLinks.classList.contains('active') ? 'close' : 'menu';
        }
    });

    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', event => {
            if (window.innerWidth > 992) return;
            if (link.getAttribute('href') === '#') {
                event.preventDefault();
                link.closest('.dropdown')?.classList.toggle('dropdown-open');
                return;
            }
            mobileToggle.classList.remove('active');
            navLinks.classList.remove('active');
            document.body.classList.remove('menu-open');
            const icon = mobileToggle.querySelector('.hamburger-icon');
            if (icon) icon.textContent = 'menu';
        });
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth <= 992) return;
        mobileToggle.classList.remove('active');
        navLinks.classList.remove('active');
        document.body.classList.remove('menu-open');
        const icon = mobileToggle.querySelector('.hamburger-icon');
        if (icon) icon.textContent = 'menu';
    });
}

function initLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    if (!loadingScreen) return;

    window.addEventListener('load', () => {
        setTimeout(() => {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }, 900);
    });
}

function initNewsletterForm() {
    const newsletterForm = document.getElementById('newsletter-form');
    if (!newsletterForm) return;

    newsletterForm.addEventListener('submit', event => {
        event.preventDefault();
        const email = newsletterForm.querySelector('input').value.trim();
        if (!email) return;
        showNotification(`Thank you! ${email} has been subscribed.`);
        newsletterForm.reset();
    });
}

function initContactForm() {
    const contactForm = document.querySelector('.contact-form form');
    if (!contactForm) return;

    contactForm.addEventListener('submit', event => {
        event.preventDefault();
        showNotification('Thank you. NALOU DESIGNS will contact you shortly.');
        contactForm.reset();
    });
}

function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (event) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const target = document.querySelector(targetId);
            if (!target) return;

            event.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        });
    });
}

function initSearchOverlay() {
    const searchButtons = document.querySelectorAll('#search-btn');
    if (searchButtons.length === 0) return;

    const overlay = document.createElement('div');
    overlay.className = 'search-overlay';
    overlay.innerHTML = `
        <button class="search-close" type="button" aria-label="Close search"><span class="material-symbols-outlined">close</span></button>
        <form class="search-box" id="site-search-form">
            <span class="text-gold">NALOU DESIGNS</span>
            <label for="site-search-input">Search the collection</label>
            <div class="search-input-row">
                <input id="site-search-input" type="search" placeholder="T-shirts, sneakers, jerseys..." autocomplete="off">
                <button type="submit" class="btn btn-gold">Search</button>
            </div>
        </form>
    `;
    document.body.appendChild(overlay);

    const input = overlay.querySelector('#site-search-input');
    const params = new URLSearchParams(window.location.search);
    input.value = params.get('search') || '';

    searchButtons.forEach(button => {
        button.addEventListener('click', event => {
            event.preventDefault();
            overlay.classList.add('active');
            setTimeout(() => input.focus(), 100);
        });
    });

    overlay.querySelector('.search-close').addEventListener('click', () => {
        overlay.classList.remove('active');
    });

    overlay.addEventListener('click', event => {
        if (event.target === overlay) overlay.classList.remove('active');
    });

    overlay.querySelector('form').addEventListener('submit', event => {
        event.preventDefault();
        const query = input.value.trim();
        if (!query) return;
        window.location.href = `shop.html?search=${encodeURIComponent(query)}`;
    });
}

function initTestimonialSlider() {
    const slider = document.querySelector('.testimonial-slider');
    if (!slider) return;

    const cards = Array.from(slider.querySelectorAll('.testimonial-card'));
    if (cards.length < 2) return;

    let currentIndex = 0;

    setInterval(() => {
        const firstCard = cards[0];
        const gap = 30;
        const cardWidth = firstCard.offsetWidth + gap;
        const maxScroll = slider.scrollWidth - slider.clientWidth;

        currentIndex += 1;
        const nextScroll = Math.min(cardWidth * currentIndex, maxScroll);

        if (nextScroll >= maxScroll) {
            currentIndex = 0;
            slider.scrollTo({ left: 0, behavior: 'smooth' });
            return;
        }

        slider.scrollTo({ left: nextScroll, behavior: 'smooth' });
    }, 4500);
}

function initHomeProducts() {
    const trendingGrid = document.getElementById('trending-grid');
    if (!trendingGrid || typeof products === 'undefined') return;

    if (typeof showProductSkeletons === 'function') {
        showProductSkeletons('trending-grid', 6);
    }

    setTimeout(() => {
        renderProducts(products.filter(product => product.trending).slice(0, 8), 'trending-grid');
        refreshAos();
    }, 350);
}

function initShopProducts() {
    const shopGrid = document.getElementById('shop-grid');
    if (!shopGrid || typeof products === 'undefined') return;

    const productCount = document.getElementById('product-count');
    const sortSelect = document.getElementById('sort-select');
    const params = new URLSearchParams(window.location.search);
    const state = {
        category: params.get('category') || 'all',
        price: params.get('price') || 'all',
        filter: params.get('filter') || 'all',
        search: params.get('search') || '',
        sort: params.get('sort') || 'newest'
    };

    if (sortSelect) sortSelect.value = state.sort;

    document.querySelectorAll('[data-category]').forEach(link => {
        if (link.dataset.category === state.category) link.classList.add('active');
        else link.classList.remove('active');

        link.addEventListener('click', event => {
            event.preventDefault();
            state.category = link.dataset.category;
            state.filter = 'all';
            document.querySelectorAll('[data-category]').forEach(item => item.classList.remove('active'));
            link.classList.add('active');
            applyShopFilters();
        });
    });

    document.querySelectorAll('[data-price]').forEach(link => {
        if (link.dataset.price === state.price) link.classList.add('active');

        link.addEventListener('click', event => {
            event.preventDefault();
            state.price = state.price === link.dataset.price ? 'all' : link.dataset.price;
            document.querySelectorAll('[data-price]').forEach(item => item.classList.remove('active'));
            if (state.price !== 'all') link.classList.add('active');
            applyShopFilters();
        });
    });

    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            state.sort = sortSelect.value;
            applyShopFilters();
        });
    }

    applyShopFilters();

    function applyShopFilters() {
        let filteredProducts = [...products];

        if (state.category !== 'all') {
            filteredProducts = filteredProducts.filter(product => product.category === state.category);
        }

        if (state.filter === 'trending') {
            filteredProducts = filteredProducts.filter(product => product.trending);
        }

        if (state.filter === 'wishlist' && typeof getWishlist === 'function') {
            const wishlist = getWishlist();
            filteredProducts = filteredProducts.filter(product => wishlist.includes(product.id));
        }

        if (state.search) {
            const searchTerm = state.search.toLowerCase();
            filteredProducts = filteredProducts.filter(product => {
                const haystack = `${product.name} ${product.category}`.toLowerCase();
                return haystack.includes(searchTerm);
            });
        }

        filteredProducts = filterByPrice(filteredProducts, state.price);
        filteredProducts = sortProducts(filteredProducts, state.sort);

        renderProducts(filteredProducts, 'shop-grid');
        if (productCount) productCount.innerText = filteredProducts.length;
        refreshAos();
    }
}

function filterByPrice(items, priceRange) {
    if (priceRange === 'under-150') return items.filter(product => product.price < 150);
    if (priceRange === '150-200') return items.filter(product => product.price >= 150 && product.price <= 200);
    if (priceRange === '200-300') return items.filter(product => product.price >= 200 && product.price <= 300);
    if (priceRange === 'above-300') return items.filter(product => product.price > 300);
    return items;
}

function sortProducts(items, sortBy) {
    const sorted = [...items];
    if (sortBy === 'price-low') sorted.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-high') sorted.sort((a, b) => b.price - a.price);
    if (sortBy === 'popular') sorted.sort((a, b) => Number(b.trending) - Number(a.trending));
    if (sortBy === 'newest') sorted.sort((a, b) => b.id - a.id);
    return sorted;
}

function initWishlistBadge() {
    if (typeof updateWishlistCount === 'function') {
        updateWishlistCount();
        return;
    }

    const wishlist = JSON.parse(localStorage.getItem('nalou_wishlist')) || [];
    document.querySelectorAll('#wishlist-count').forEach(counter => {
        counter.innerText = wishlist.length;
    });
}

function refreshAos() {
    if (typeof AOS !== 'undefined') {
        AOS.refreshHard();
    }
}

function addFitToCart() {
    if (typeof products === 'undefined' || typeof cart === 'undefined') return;

    const fitProductIds = [10, 85, 30];
    fitProductIds.forEach(productId => {
        const product = products.find(item => item.id === productId);
        if (!product) return;

        const existing = cart.find(item => item.id === productId);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
    });

    saveCart();
    updateCartCount();
    showNotification('Complete fit added to cart.');
}
