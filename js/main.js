document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Data Definitions ---
    const products = [
        {
            id: 1,
            name: "Smart Health Headphones",
            price: 299,
            category: "audio",
            image: "images/headphones.png",
            sold: 450,
            desc: "Next-gen audio with integrated heart rate and fitness tracking sensors.",
            features: ["Active Noise Cancelling", "Biometric Sensors", "40h Battery Life", "Spatial Audio"]
        },
        {
            id: 2,
            name: "Wireless Gaming Headset",
            price: 159,
            category: "audio",
            image: "images/headset.png",
            sold: 820,
            desc: "Ultra-low latency wireless headset with 7.1 immersive surround sound.",
            features: ["Pro-grade Mic", "Memory Foam Pads", "2.4GHz Wireless", "RGB Synergy"]
        },
        {
            id: 3,
            name: "Mobile Accessories Kit",
            price: 49,
            category: "mobile",
            image: "images/kit.png",
            sold: 1200,
            desc: "The ultimate travel companion for your smartphone. Fast and secure.",
            features: ["Nitrogen Cooled Cable", "MagSafe Compatible", "Shockproof Case", "Universal Adapter"]
        },
        {
            id: 4,
            name: "Fast Charging Power Bank",
            price: 89,
            category: "mobile",
            image: "images/powerbank.png",
            sold: 2100,
            desc: "Massive 20000mAh capacity with dual USB-C Power Delivery ports.",
            features: ["PD 3.0 Support", "Digital Display", "Ultra-Slim Design", "Flight Safe"]
        },
        {
            id: 5,
            name: "Smart Fitness Watch",
            price: 199,
            category: "fitness",
            image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
            sold: 340,
            desc: "Advanced health monitoring with built-in GPS and workout coaching.",
            features: ["ECG Monitoring", "Always-on Retina Display", "Waterproof 50m", "Sleep Tracking"]
        },
        {
            id: 6,
            name: "LED Smart Lamp",
            price: 69,
            category: "smart",
            image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80",
            sold: 560,
            desc: "Intelligent lighting that syncs with your music and mood.",
            features: ["16M Colors", "Voice Control", "Schedule Support", "Eye-Comfort Mode"]
        },
        {
            id: 7,
            name: "VR Vision Pro",
            price: 899,
            category: "smart",
            image: "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?auto=format&fit=crop&w=600&q=80",
            sold: 120,
            desc: "Experience true immersion with 8K resolution and hand tracking.",
            features: ["8K Dual Displays", "LiDAR Tracking", "Spatial Audio", "Lightweight Design"]
        },
        {
            id: 8,
            name: "Pro Drone 4K",
            price: 1299,
            category: "smart",
            image: "https://images.unsplash.com/photo-1507582020474-9a35b7d455d9?auto=format&fit=crop&w=600&q=80",
            sold: 95,
            desc: "Professional aerial photography drone with 3-axis gimbal stability.",
            features: ["4K 60fps Video", "Obstacle Avoidance", "10km Range", "Smart Follow Me"]
        }
    ];

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];

    // --- 2. Selectors ---
    const productGrid = document.getElementById('main-product-grid');
    const cartDrawer = document.getElementById('cart-drawer');
    const wishlistDrawer = document.getElementById('wishlist-drawer');
    const cartCounter = document.getElementById('cart-counter');
    const wishlistCounter = document.getElementById('wishlist-counter');
    const cartItemsList = document.getElementById('cart-items');
    const cartSubtotalEl = document.getElementById('cart-subtotal');
    const cartTotalEl = document.getElementById('cart-total');
    const checkoutModal = document.getElementById('checkout-modal');
    const productModal = document.getElementById('product-modal');
    const loader = document.getElementById('loader');

    // --- 3. Rendering Functions ---
    function renderProducts(filter = 'all') {
        productGrid.innerHTML = '';
        const filtered = filter === 'all' ? products : products.filter(p => p.category === filter);

        filtered.forEach(p => {
            const isWishlisted = wishlist.includes(p.id);
            const card = document.createElement('div');
            card.className = 'product-card';
            card.setAttribute('data-aos', 'fade-up');
            card.innerHTML = `
                <div class="product-img">
                    <img src="${p.image}" alt="${p.name}">
                    <span class="sold-tag">${p.sold}+ Sold</span>
                    <button class="wishlist-btn ${isWishlisted ? 'active' : ''}" data-id="${p.id}">
                        <i class="${isWishlisted ? 'fas' : 'far'} fa-heart"></i>
                    </button>
                    <div class="product-overlay">
                        <button class="btn btn-primary quick-view" data-id="${p.id}">Quick View</button>
                    </div>
                </div>
                <div class="product-info">
                    <h3>${p.name}</h3>
                    <div class="product-footer">
                        <span class="price">$${p.price.toFixed(2)}</span>
                        <button class="btn-icon add-to-cart-btn" data-id="${p.id}"><i class="fas fa-cart-plus"></i></button>
                    </div>
                </div>
            `;
            productGrid.appendChild(card);
        });

        // Re-init AOS for dynamically added items would need the library, but using observer:
        document.querySelectorAll('[data-aos]').forEach(el => observer.observe(el));
    }

    function renderCart() {
        if (cart.length === 0) {
            cartItemsList.innerHTML = `
                <div class="empty-cart-msg">
                    <i class="fas fa-shopping-basket"></i>
                    <p>Your cart is empty</p>
                    <button class="btn btn-primary" id="drawer-shop-btn">Start Shopping</button>
                </div>
            `;
            cartSubtotalEl.innerText = '$0.00';
            cartTotalEl.innerText = '$0.00';
            cartCounter.innerText = '0';
            return;
        }

        cartItemsList.innerHTML = '';
        let subtotal = 0;
        cart.forEach((item, index) => {
            const product = products.find(p => p.id === item.id);
            subtotal += product.price * item.qty;
            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
                <img src="${product.image}" alt="${product.name}">
                <div class="cart-item-info">
                    <h4>${product.name} (x${item.qty})</h4>
                    <span class="cart-item-price">$${(product.price * item.qty).toFixed(2)}</span>
                    <div class="remove-item" data-index="${index}">Remove</div>
                </div>
            `;
            cartItemsList.appendChild(itemEl);
        });

        cartSubtotalEl.innerText = `$${subtotal.toFixed(2)}`;
        cartTotalEl.innerText = `$${subtotal.toFixed(2)}`;
        cartCounter.innerText = cart.reduce((acc, curr) => acc + curr.qty, 0);
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    function renderWishlist() {
        const wishlistBody = document.getElementById('wishlist-items');
        if (wishlist.length === 0) {
            wishlistBody.innerHTML = `<div class="empty-cart-msg"><i class="far fa-heart"></i><p>Your wishlist is empty</p></div>`;
            wishlistCounter.innerText = '0';
            return;
        }

        wishlistBody.innerHTML = '';
        wishlist.forEach(id => {
            const product = products.find(p => p.id === id);
            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
                <img src="${product.image}" alt="${product.name}">
                <div class="cart-item-info">
                    <h4>${product.name}</h4>
                    <span class="cart-item-price">$${product.price.toFixed(2)}</span>
                    <div class="remove-wishlist" data-id="${id}">Move to Cart</div>
                </div>
            `;
            wishlistBody.appendChild(itemEl);
        });
        wishlistCounter.innerText = wishlist.length;
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
    }

    // --- 4. Event Listeners ---

    // Global Click Handler for delegation
    document.addEventListener('click', (e) => {
        // Add to Cart
        if (e.target.closest('.add-to-cart-btn')) {
            const btn = e.target.closest('.add-to-cart-btn');
            const id = parseInt(btn.getAttribute('data-id'));
            addToCart(id);
        }

        // Quick View
        if (e.target.closest('.quick-view')) {
            const id = parseInt(e.target.closest('.quick-view').getAttribute('data-id'));
            openProductModal(id);
        }

        // Wishlist Toggle
        if (e.target.closest('.wishlist-btn')) {
            const btn = e.target.closest('.wishlist-btn');
            const id = parseInt(btn.getAttribute('data-id'));
            toggleWishlist(id, btn);
        }

        // Remove from Cart
        if (e.target.classList.contains('remove-item')) {
            const index = e.target.getAttribute('data-index');
            cart.splice(index, 1);
            renderCart();
        }

        // Move from Wishlist to Cart
        if (e.target.classList.contains('remove-wishlist')) {
            const id = parseInt(e.target.getAttribute('data-id'));
            wishlist = wishlist.filter(item => item !== id);
            addToCart(id);
            renderWishlist();
        }

        // Filter Buttons
        if (e.target.classList.contains('filter-btn')) {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderProducts(e.target.getAttribute('data-filter'));
        }

        // Category Cards
        if (e.target.closest('.category-card')) {
            const cat = e.target.closest('.category-card').getAttribute('data-category');
            renderProducts(cat);
            window.location.href = "#products";
            document.querySelectorAll('.filter-btn').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-filter') === cat);
            });
        }
    });

    // Drawer Toggles
    document.getElementById('open-cart').addEventListener('click', () => cartDrawer.classList.add('open'));
    document.getElementById('close-cart').addEventListener('click', () => cartDrawer.classList.remove('open'));
    document.getElementById('open-wishlist').addEventListener('click', () => wishlistDrawer.classList.add('open'));
    document.getElementById('close-wishlist').addEventListener('click', () => wishlistDrawer.classList.remove('open'));

    // Checkout Modal
    document.getElementById('checkout-btn').addEventListener('click', () => {
        if (cart.length === 0) {
            showToast("Your cart is empty!");
            return;
        }
        cartDrawer.classList.remove('open');
        openCheckoutModal();
    });

    document.getElementById('close-checkout').addEventListener('click', () => checkoutModal.classList.remove('open'));
    document.getElementById('close-product-modal').addEventListener('click', () => productModal.classList.remove('open'));

    // Payment Option Switching
    document.querySelectorAll('.payment-opt').forEach(opt => {
        opt.addEventListener('click', function () {
            document.querySelectorAll('.payment-opt').forEach(o => o.classList.remove('active'));
            this.classList.add('active');
            this.querySelector('input').checked = true;
        });
    });

    // --- 5. Logic Core ---

    function addToCart(id) {
        const existing = cart.find(item => item.id === id);
        if (existing) {
            existing.qty++;
        } else {
            cart.push({ id, qty: 1 });
        }
        renderCart();
        showToast("Added to shopping bag!");

        // Open drawer on add
        setTimeout(() => cartDrawer.classList.add('open'), 300);
    }

    function toggleWishlist(id, btn) {
        if (wishlist.includes(id)) {
            wishlist = wishlist.filter(item => item !== id);
            btn.classList.remove('active');
            btn.innerHTML = '<i class="far fa-heart"></i>';
            showToast("Removed from wishlist");
        } else {
            wishlist.push(id);
            btn.classList.add('active');
            btn.innerHTML = '<i class="fas fa-heart"></i>';
            showToast("Added to wishlist!");
        }
        renderWishlist();
    }

    function openProductModal(id) {
        const p = products.find(item => item.id === id);
        document.getElementById('detail-img').src = p.image;
        document.getElementById('detail-title').innerText = p.name;
        document.getElementById('detail-price').innerText = `$${p.price.toFixed(2)}`;
        document.getElementById('detail-desc').innerText = p.desc;
        document.getElementById('detail-sold').innerHTML = `<i class="fas fa-fire"></i> ${p.sold}+ Sold`;

        const featureList = document.getElementById('detail-features');
        featureList.innerHTML = '';
        p.features.forEach(f => {
            const li = document.createElement('li');
            li.innerText = f;
            featureList.appendChild(li);
        });

        const addBtn = document.getElementById('detail-add-cart');
        addBtn.onclick = () => {
            addToCart(p.id);
            productModal.classList.remove('open');
        };

        productModal.classList.add('open');
    }

    function openCheckoutModal() {
        const summaryBody = document.getElementById('checkout-items-list');
        summaryBody.innerHTML = '';
        let subtotal = 0;

        cart.forEach(item => {
            const p = products.find(prod => prod.id === item.id);
            subtotal += p.price * item.qty;
            const row = document.createElement('div');
            row.className = 'summary-line';
            row.innerHTML = `<span>${p.name} (x${item.qty})</span> <span>$${(p.price * item.qty).toFixed(2)}</span>`;
            summaryBody.appendChild(row);
        });

        const tax = subtotal * 0.05;
        document.getElementById('order-subtotal').innerText = `$${subtotal.toFixed(2)}`;
        document.getElementById('order-tax').innerText = `$${tax.toFixed(2)}`;
        document.getElementById('order-total').innerText = `$${(subtotal + tax).toFixed(2)}`;

        checkoutModal.classList.add('open');
    }

    function showToast(msg) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerText = msg;
        // Simple styles for demo, normally would be in CSS
        Object.assign(toast.style, {
            position: 'fixed', bottom: '30px', left: '50%', transform: 'translateX(-50%)',
            background: 'var(--secondary-color)', color: 'white', padding: '12px 30px',
            borderRadius: '50px', zIndex: '10006', boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
            animation: 'fadeInUp 0.3s ease'
        });
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }

    // --- 6. Initialization ---

    // Loader handling
    window.addEventListener('load', () => {
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => loader.style.display = 'none', 500);
        }, 800);
    });

    // Observer for AOS effect
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('aos-animate');
            }
        });
    }, { threshold: 0.1 });

    // Initial renders
    renderProducts();
    renderCart();
    renderWishlist();

    // Scroll Navbar Effect
    window.addEventListener('scroll', () => {
        const header = document.querySelector('.header');
        header.classList.toggle('scrolled', window.scrollY > 50);
    });

    // Place Order Animation
    document.getElementById('place-order-btn').addEventListener('click', () => {
        const btn = document.getElementById('place-order-btn');
        btn.innerText = "Processing...";
        btn.disabled = true;

        setTimeout(() => {
            showToast("Order Placed Successfully! Thank you.");
            cart = [];
            renderCart();
            checkoutModal.classList.remove('open');
            btn.innerText = "Complete Purchase";
            btn.disabled = false;
        }, 2000);
    });

    // --- 7. Interactive Visuals (New) ---
    document.addEventListener('mousemove', (e) => {
        const mouseX = e.clientX;
        const mouseY = e.clientY;

        // Hero Product Parallax
        const heroImg = document.querySelector('.hero-product-img');
        if (heroImg) {
            const moveX = (window.innerWidth / 2 - mouseX) / 30;
            const moveY = (window.innerHeight / 2 - mouseY) / 30;
            // Combining the float animation with parallax might be tricky, so we apply it to the wrapper or container
            // Better: just apply to the img inside
            const img = heroImg.querySelector('img');
            if (img) {
                img.style.transform = `translate(${moveX}px, ${moveY}px) rotate(${moveX / 10}deg)`;
            }
        }

        // Category Visual Parallax
        const catVisual = document.querySelector('.visual-orb');
        if (catVisual) {
            const moveX = (window.innerWidth / 2 - mouseX) / 60;
            const moveY = (window.innerHeight / 2 - mouseY) / 60;
            catVisual.style.transform = `translate(${moveX}px, ${moveY}px)`;
        }

        // Floating Shapes Parallax
        document.querySelectorAll('.floating-shape').forEach((shape, idx) => {
            const speed = (idx + 1) * 20;
            const moveX = (window.innerWidth / 2 - mouseX) / speed;
            const moveY = (window.innerHeight / 2 - mouseY) / speed;
            shape.style.transform = `translate(${moveX}px, ${moveY}px)`;
        });
    });
});
