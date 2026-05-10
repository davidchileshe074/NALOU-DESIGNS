/**
 * NALOU DESIGNS — Mobile Bottom Navigation Bar
 * Automatically injects a premium bottom nav on mobile devices.
 * Uses Google Material Symbols Outlined icons.
 * Syncs badge counts with the existing cart/wishlist system.
 */

(function () {
    'use strict';

    /* ── Detect current page for active state ── */
    function getCurrentPage() {
        var path = window.location.pathname.toLowerCase();
        var search = window.location.search.toLowerCase();

        if (path.endsWith('index.html') || path.endsWith('/') || path === '') return 'home';
        if (path.endsWith('shop.html') && search.includes('filter=wishlist')) return 'wishlist';
        if (path.endsWith('shop.html')) return 'shop';
        if (path.endsWith('cart.html')) return 'cart';
        if (path.endsWith('about.html')) return 'home';
        if (path.endsWith('contact.html')) return 'home';
        if (path.endsWith('product.html')) return 'shop';
        return 'home';
    }

    /* ── Build the bottom nav HTML ── */
    function buildBottomNav() {
        var currentPage = getCurrentPage();

        var nav = document.createElement('nav');
        nav.className = 'mobile-bottom-nav';
        nav.setAttribute('aria-label', 'Mobile navigation');
        nav.id = 'mobile-bottom-nav';

        var items = [
            {
                id: 'home',
                label: 'Home',
                icon: 'home',
                href: 'index.html'
            },
            {
                id: 'shop',
                label: 'Shop',
                icon: 'storefront',
                href: 'shop.html',
                extraClass: 'nav-shop'
            },
            {
                id: 'search',
                label: 'Search',
                icon: 'search',
                href: '#',
                action: 'search'
            },
            {
                id: 'wishlist',
                label: 'Wishlist',
                icon: 'favorite',
                href: 'shop.html?filter=wishlist',
                badge: 'wishlist'
            },
            {
                id: 'cart',
                label: 'Cart',
                icon: 'shopping_bag',
                href: 'cart.html',
                badge: 'cart'
            }
        ];

        items.forEach(function (item) {
            var a = document.createElement('a');
            a.className = 'bottom-nav-item' + (currentPage === item.id ? ' active' : '') + (item.extraClass ? ' ' + item.extraClass : '');
            a.href = item.href;
            a.setAttribute('aria-label', item.label);

            if (item.action === 'search') {
                a.addEventListener('click', function (e) {
                    e.preventDefault();
                    // Trigger the existing search overlay
                    var searchBtn = document.querySelector('#search-btn');
                    if (searchBtn) searchBtn.click();
                });
            }

            // Icon — Material Symbols Outlined
            var icon = document.createElement('span');
            icon.className = 'material-symbols-outlined';
            icon.textContent = item.icon;
            a.appendChild(icon);

            // Label
            var label = document.createElement('span');
            label.className = 'bottom-nav-label';
            label.textContent = item.label;
            a.appendChild(label);

            // Badge (cart/wishlist count)
            if (item.badge) {
                var badge = document.createElement('span');
                badge.className = 'bottom-nav-badge';
                badge.id = 'bottom-nav-' + item.badge + '-count';
                badge.setAttribute('data-count', '0');
                badge.textContent = '0';
                a.appendChild(badge);
            }

            nav.appendChild(a);
        });

        document.body.appendChild(nav);
    }

    /* ── Sync badge counts with existing counters ── */
    function syncBadges() {
        // Cart count
        var cartCountEl = document.getElementById('cart-count');
        var bottomCartBadge = document.getElementById('bottom-nav-cart-count');
        if (cartCountEl && bottomCartBadge) {
            var count = cartCountEl.textContent.trim();
            var prev = bottomCartBadge.getAttribute('data-count');
            bottomCartBadge.textContent = count;
            bottomCartBadge.setAttribute('data-count', count);

            // Bump animation when count changes
            if (prev !== count && count !== '0') {
                bottomCartBadge.classList.remove('bump');
                void bottomCartBadge.offsetWidth; // force reflow
                bottomCartBadge.classList.add('bump');
            }
        }

        // Wishlist count
        var wishlistCountEl = document.getElementById('wishlist-count');
        var bottomWishlistBadge = document.getElementById('bottom-nav-wishlist-count');
        if (wishlistCountEl && bottomWishlistBadge) {
            var wCount = wishlistCountEl.textContent.trim();
            bottomWishlistBadge.textContent = wCount;
            bottomWishlistBadge.setAttribute('data-count', wCount);
        }
    }

    /* ── Observe changes to the original counters ── */
    function observeCounters() {
        var targets = ['cart-count', 'wishlist-count'];
        targets.forEach(function (id) {
            var el = document.getElementById(id);
            if (!el) return;

            var observer = new MutationObserver(function () {
                syncBadges();
            });

            observer.observe(el, { childList: true, characterData: true, subtree: true });
        });
    }

    /* ── Hide bottom nav when scrolling down, show on scroll up ── */
    function initScrollBehavior() {
        var nav = document.getElementById('mobile-bottom-nav');
        if (!nav) return;

        var lastScrollY = window.pageYOffset;
        var ticking = false;

        window.addEventListener('scroll', function () {
            if (!ticking) {
                window.requestAnimationFrame(function () {
                    var currentScrollY = window.pageYOffset;

                    if (currentScrollY > lastScrollY && currentScrollY > 300) {
                        // Scrolling down — hide
                        nav.style.transform = 'translateY(100%)';
                        nav.style.transition = 'transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)';
                    } else {
                        // Scrolling up — show
                        nav.style.transform = 'translateY(0)';
                        nav.style.transition = 'transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)';
                    }

                    lastScrollY = currentScrollY;
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    }

    /* ── Initialize ── */
    function init() {
        // Only inject on small screens
        if (window.innerWidth > 768) return;

        buildBottomNav();
        syncBadges();
        observeCounters();
        initScrollBehavior();
    }

    // Run on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Also inject if the window is resized to mobile
    var resizeTimer;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
            var existing = document.getElementById('mobile-bottom-nav');
            if (window.innerWidth <= 768 && !existing) {
                init();
            } else if (window.innerWidth > 768 && existing) {
                existing.remove();
            }
        }, 250);
    });
})();
