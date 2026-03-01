/**
 * SHOPEASY - Main JavaScript File
 * Handles: Cart, Authentication, Chatbot, Form Validation, UI Interactions
 */

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Format price to currency string
 */
function formatPrice(price) {
    return '$' + parseFloat(price).toFixed(2);
}

/**
 * Generate unique ID
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Show toast notification
 */
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-orange-500';
    toast.className = `fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50 transform transition-all duration-300 translate-x-full`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.remove('translate-x-full'), 100);
    setTimeout(() => {
        toast.classList.add('translate-x-full');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============================================
// CART SYSTEM
// ============================================

const Cart = {
    key: 'shopeasy_cart',
    
    /**
     * Get cart from localStorage
     */
    get() {
        const cart = localStorage.getItem(this.key);
        return cart ? JSON.parse(cart) : [];
    },
    
    /**
     * Save cart to localStorage
     */
    save(cart) {
        localStorage.setItem(this.key, JSON.stringify(cart));
        this.updateBadge();
    },
    
    /**
     * Add item to cart
     */
    add(item) {
        const cart = this.get();
        const existingItem = cart.find(i => i.id === item.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...item, quantity: 1 });
        }
        
        this.save(cart);
        showToast(`${item.name} added to cart!`);
    },
    
    /**
     * Remove item from cart
     */
    remove(id) {
        let cart = this.get();
        cart = cart.filter(item => item.id !== id);
        this.save(cart);
        this.render();
        showToast('Item removed from cart');
    },
    
    /**
     * Update item quantity
     */
    updateQuantity(id, quantity) {
        const cart = this.get();
        const item = cart.find(i => i.id === id);
        
        if (item) {
            if (quantity <= 0) {
                this.remove(id);
                return;
            }
            item.quantity = quantity;
            this.save(cart);
            this.render();
        }
    },
    
    /**
     * Get total items count
     */
    getCount() {
        return this.get().reduce((total, item) => total + item.quantity, 0);
    },
    
    /**
     * Get total price
     */
    getTotal() {
        return this.get().reduce((total, item) => total + (item.price * item.quantity), 0);
    },
    
    /**
     * Clear cart
     */
    clear() {
        localStorage.removeItem(this.key);
        this.updateBadge();
    },
    
    /**
     * Update cart badge
     */
    updateBadge() {
        const badges = document.querySelectorAll('.cart-badge');
        const count = this.getCount();
        badges.forEach(badge => {
            badge.textContent = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
        });
    },
    
    /**
     * Render cart (for cart pages)
     */
    render() {
        // Cart 1 - Card-based layout
        const cart1Container = document.getElementById('cart1-items');
        if (cart1Container) {
            this.renderCart1(cart1Container);
        }
        
        // Cart 2 - Table-based layout
        const cart2Container = document.getElementById('cart2-items');
        if (cart2Container) {
            this.renderCart2(cart2Container);
        }
        
        // Update totals
        this.updateTotals();
    },
    
    /**
     * Render cart 1 (card layout)
     */
    renderCart1(container) {
        const cart = this.get();
        
        if (cart.length === 0) {
            container.innerHTML = `
                <div class="text-center py-12">
                    <i class="fas fa-shopping-cart text-6xl text-gray-300 mb-4"></i>
                    <p class="text-gray-500 text-lg">Your cart is empty</p>
                    <a href="homepage1.html" class="inline-block mt-4 bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition">Continue Shopping</a>
                </div>
            `;
            return;
        }
        
        container.innerHTML = cart.map(item => `
            <div class="bg-white rounded-xl shadow-md p-4 flex items-center gap-4 hover:shadow-lg transition duration-300">
                <img src="${item.image}" alt="${item.name}" class="w-24 h-24 object-cover rounded-lg">
                <div class="flex-1">
                    <h3 class="font-semibold text-gray-800">${item.name}</h3>
                    <p class="text-orange-500 font-bold">${formatPrice(item.price)}</p>
                </div>
                <div class="flex items-center gap-2">
                    <button onclick="Cart.updateQuantity('${item.id}', ${item.quantity - 1})" 
                            class="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition">
                        <i class="fas fa-minus text-sm"></i>
                    </button>
                    <span class="w-8 text-center font-semibold">${item.quantity}</span>
                    <button onclick="Cart.updateQuantity('${item.id}', ${item.quantity + 1})" 
                            class="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition">
                        <i class="fas fa-plus text-sm"></i>
                    </button>
                </div>
                <button onclick="Cart.remove('${item.id}')" 
                        class="text-red-500 hover:text-red-700 transition p-2">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `).join('');
    },
    
    /**
     * Render cart 2 (table layout)
     */
    renderCart2(container) {
        const cart = this.get();
        
        if (cart.length === 0) {
            container.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center py-12">
                        <i class="fas fa-shopping-cart text-6xl text-gray-300 mb-4"></i>
                        <p class="text-gray-500 text-lg">Your cart is empty</p>
                        <a href="homepage1.html" class="inline-block mt-4 bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition">Continue Shopping</a>
                    </td>
                </tr>
            `;
            return;
        }
        
        container.innerHTML = cart.map(item => `
            <tr class="border-b hover:bg-gray-50 transition">
                <td class="py-4 px-4">
                    <div class="flex items-center gap-4">
                        <img src="${item.image}" alt="${item.name}" class="w-16 h-16 object-cover rounded-lg">
                        <span class="font-medium text-gray-800">${item.name}</span>
                    </div>
                </td>
                <td class="py-4 px-4 text-orange-500 font-semibold">${formatPrice(item.price)}</td>
                <td class="py-4 px-4">
                    <div class="flex items-center gap-2">
                        <button onclick="Cart.updateQuantity('${item.id}', ${item.quantity - 1})" 
                                class="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition">
                            <i class="fas fa-minus text-sm"></i>
                        </button>
                        <span class="w-8 text-center font-semibold">${item.quantity}</span>
                        <button onclick="Cart.updateQuantity('${item.id}', ${item.quantity + 1})" 
                                class="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition">
                            <i class="fas fa-plus text-sm"></i>
                        </button>
                    </div>
                </td>
                <td class="py-4 px-4 font-semibold text-gray-800">${formatPrice(item.price * item.quantity)}</td>
                <td class="py-4 px-4">
                    <button onclick="Cart.remove('${item.id}')" 
                            class="text-red-500 hover:text-red-700 transition p-2">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    },
    
    /**
     * Update total displays
     */
    updateTotals() {
        const subtotal = this.getTotal();
        const shipping = subtotal > 0 ? 5.99 : 0;
        const total = subtotal + shipping;
        
        document.querySelectorAll('.cart-subtotal').forEach(el => el.textContent = formatPrice(subtotal));
        document.querySelectorAll('.cart-shipping').forEach(el => el.textContent = formatPrice(shipping));
        document.querySelectorAll('.cart-total').forEach(el => el.textContent = formatPrice(total));
    }
};

// ============================================
// AUTHENTICATION SYSTEM
// ============================================

const Auth = {
    usersKey: 'shopeasy_users',
    sessionKey: 'shopeasy_session',
    
    /**
     * Get all users
     */
    getUsers() {
        const users = localStorage.getItem(this.usersKey);
        return users ? JSON.parse(users) : [];
    },
    
    /**
     * Save users
     */
    saveUsers(users) {
        localStorage.setItem(this.usersKey, JSON.stringify(users));
    },
    
    /**
     * Register new user
     */
    register(userData) {
        const users = this.getUsers();
        
        // Check for duplicate email
        if (users.some(u => u.email === userData.email)) {
            return { success: false, message: 'Email already registered' };
        }
        
        const newUser = {
            id: generateId(),
            ...userData,
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        this.saveUsers(users);
        
        // Auto login
        this.setSession(newUser);
        
        return { success: true, message: 'Registration successful!' };
    },
    
    /**
     * Login user
     */
    login(email, password) {
        const users = this.getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        
        if (!user) {
            return { success: false, message: 'Invalid email or password' };
        }
        
        this.setSession(user);
        return { success: true, message: 'Login successful!' };
    },
    
    /**
     * Set session
     */
    setSession(user) {
        const session = {
            id: user.id,
            name: user.name,
            email: user.email,
            loggedInAt: new Date().toISOString()
        };
        localStorage.setItem(this.sessionKey, JSON.stringify(session));
    },
    
    /**
     * Get current session
     */
    getSession() {
        const session = localStorage.getItem(this.sessionKey);
        return session ? JSON.parse(session) : null;
    },
    
    /**
     * Check if logged in
     */
    isLoggedIn() {
        return this.getSession() !== null;
    },
    
    /**
     * Logout user
     */
    logout() {
        localStorage.removeItem(this.sessionKey);
        showToast('Logged out successfully');
        setTimeout(() => window.location.href = 'index.html', 1000);
    },
    
    /**
     * Update UI based on auth state
     */
    updateUI() {
        const session = this.getSession();
        const authLinks = document.querySelectorAll('.auth-link');
        const userNameElements = document.querySelectorAll('.user-name');
        
        if (session) {
            authLinks.forEach(link => {
                link.textContent = 'Logout';
                link.href = '#';
                link.onclick = (e) => {
                    e.preventDefault();
                    this.logout();
                };
            });
            userNameElements.forEach(el => el.textContent = session.name);
        } else {
            authLinks.forEach(link => {
                link.textContent = 'Login';
                link.href = 'login.html';
                link.onclick = null;
            });
        }
    },
    
    /**
     * Protect route (redirect if not logged in)
     */
    protectRoute() {
        if (!this.isLoggedIn()) {
            showToast('Please login to access this page', 'error');
            setTimeout(() => window.location.href = 'login.html', 1500);
            return false;
        }
        return true;
    }
};

// ============================================
// CHATBOT SYSTEM
// ============================================

const Chatbot = {
    messages: [],
    
    /**
     * Predefined responses
     */
    responses: {
        'order': 'To place an order, browse our products and click "Add to Cart". When ready, go to your cart and click "Checkout". You can track your order in your account page.',
        'track': 'You can track your order by logging into your account and visiting the "Order History" section. You will need your order number.',
        'refund': 'Our refund policy allows returns within 30 days of purchase. Items must be unused and in original packaging. Contact our support team to initiate a refund.',
        'return': 'To return an item, please contact our customer service within 30 days. We will provide a return label and process your refund within 5-7 business days.',
        'delivery': 'We offer standard delivery (3-5 business days) for $5.99 and express delivery (1-2 business days) for $12.99. Free delivery on orders over $50!',
        'shipping': 'Standard shipping takes 3-5 business days. Express shipping delivers in 1-2 business days. Free shipping on orders over $50!',
        'account': 'You can manage your account by clicking on "Account" in the navigation menu. There you can update your profile, view orders, and manage addresses.',
        'login': 'Click on "Login" in the top navigation to access your account. If you don\'t have an account, you can sign up for free.',
        'password': 'To reset your password, click "Forgot Password" on the login page. We\'ll send you an email with reset instructions.',
        'payment': 'We accept all major credit cards (Visa, MasterCard, American Express), PayPal, and Apple Pay. All payments are secure and encrypted.',
        'help': 'I can help you with orders, delivery, returns, account issues, and more. Just type your question or choose from common topics: order, delivery, refund, account.',
        'contact': 'You can reach us via email at support@shopeasy.com, phone at 1-800-SHOPEASY, or use our contact form on the Contact page.',
        'hours': 'Our customer service team is available Monday-Friday, 9 AM - 6 PM EST. You can also use this chatbot 24/7 for instant answers!',
        'products': 'We offer a wide range of products including fresh fruits, vegetables, dairy, bread, cakes, frozen meat, and fish. Browse our categories to explore!',
        'price': 'Our prices are competitive and we offer regular discounts. Check our homepage for current deals and promotions!',
        'discount': 'Sign up for our newsletter to receive exclusive discounts and promotions. New customers get 10% off their first order!',
        'hi': 'Hello! Welcome to SHOPEASY! How can I help you today?',
        'hello': 'Hi there! I\'m your SHOPEASY assistant. What can I do for you?',
        'hey': 'Hey! Ready to shop? I can help with orders, delivery info, returns, and more!',
        'bye': 'Goodbye! Thanks for shopping with SHOPEASY. Have a great day!',
        'thanks': 'You\'re welcome! Happy shopping at SHOPEASY!',
        'thank': 'You\'re welcome! Is there anything else I can help you with?'
    },
    
    /**
     * Initialize chatbot
     */
    init() {
        const chatContainer = document.getElementById('chat-messages');
        if (chatContainer && this.messages.length === 0) {
            this.addMessage('bot', 'Hello! Welcome to SHOPEASY! I\'m here to help you with orders, delivery, returns, and more. What can I assist you with today?');
        }
    },
    
    /**
     * Add message to chat
     */
    addMessage(sender, text) {
        this.messages.push({ sender, text, time: new Date() });
        this.render();
        this.scrollToBottom();
    },
    
    /**
     * Send user message
     */
    send(message) {
        if (!message.trim()) return;
        
        this.addMessage('user', message);
        
        // Generate response
        setTimeout(() => {
            const response = this.generateResponse(message);
            this.addMessage('bot', response);
        }, 500);
    },
    
    /**
     * Generate response based on keywords
     */
    generateResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Check for keywords
        for (const [keyword, response] of Object.entries(this.responses)) {
            if (lowerMessage.includes(keyword)) {
                return response;
            }
        }
        
        // Default response
        return "I'm not sure I understand. I can help you with:\n• Orders and tracking\n• Delivery information\n• Returns and refunds\n• Account issues\n• Payment methods\n\nWhat would you like to know?";
    },
    
    /**
     * Render chat messages
     */
    render() {
        const container = document.getElementById('chat-messages');
        if (!container) return;
        
        container.innerHTML = this.messages.map(msg => {
            const isBot = msg.sender === 'bot';
            const time = msg.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            return `
                <div class="flex ${isBot ? 'justify-start' : 'justify-end'} mb-4">
                    <div class="max-w-[80%] ${isBot ? 'bg-white' : 'bg-green-500 text-white'} rounded-2xl px-4 py-3 shadow-md">
                        ${isBot ? `<div class="flex items-center gap-2 mb-1">
                            <div class="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                                <i class="fas fa-robot text-white text-xs"></i>
                            </div>
                            <span class="text-xs text-gray-500 font-medium">SHOPEASY Bot</span>
                        </div>` : ''}
                        <p class="text-sm whitespace-pre-line">${msg.text}</p>
                        <span class="text-xs ${isBot ? 'text-gray-400' : 'text-green-100'} block mt-1 text-right">${time}</span>
                    </div>
                </div>
            `;
        }).join('');
    },
    
    /**
     * Scroll to bottom of chat
     */
    scrollToBottom() {
        const container = document.getElementById('chat-messages');
        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    },
    
    /**
     * Quick reply buttons
     */
    quickReply(topic) {
        const messages = {
            'order': 'How do I place an order?',
            'delivery': 'What are your delivery options?',
            'refund': 'What is your refund policy?',
            'account': 'How do I manage my account?',
            'help': 'I need help'
        };
        this.send(messages[topic] || topic);
    }
};

// ============================================
// FORM VALIDATION
// ============================================

const Validation = {
    /**
     * Validate email format
     */
    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },
    
    /**
     * Validate password (min 6 characters)
     */
    isValidPassword(password) {
        return password.length >= 6;
    },
    
    /**
     * Validate phone number
     */
    isValidPhone(phone) {
        return /^[\d\s\-\+\(\)]{10,}$/.test(phone);
    },
    
    /**
     * Show field error
     */
    showError(fieldId, message) {
        const field = document.getElementById(fieldId);
        const errorEl = document.getElementById(`${fieldId}-error`);
        
        if (field) {
            field.classList.add('border-red-500', 'focus:border-red-500', 'focus:ring-red-500');
            field.classList.remove('border-gray-300', 'focus:border-green-500', 'focus:ring-green-500');
        }
        
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.classList.remove('hidden');
        }
    },
    
    /**
     * Clear field error
     */
    clearError(fieldId) {
        const field = document.getElementById(fieldId);
        const errorEl = document.getElementById(`${fieldId}-error`);
        
        if (field) {
            field.classList.remove('border-red-500', 'focus:border-red-500', 'focus:ring-red-500');
            field.classList.add('border-gray-300', 'focus:border-green-500', 'focus:ring-green-500');
        }
        
        if (errorEl) {
            errorEl.classList.add('hidden');
        }
    },
    
    /**
     * Clear all errors
     */
    clearAllErrors(formId) {
        const form = document.getElementById(formId);
        if (form) {
            const fields = form.querySelectorAll('input, textarea, select');
            fields.forEach(field => this.clearError(field.id));
        }
    }
};

// ============================================
// FAQ ACCORDION
// ============================================

const FAQ = {
    /**
     * Toggle accordion item
     */
    toggle(index) {
        const content = document.getElementById(`faq-content-${index}`);
        const icon = document.getElementById(`faq-icon-${index}`);
        
        if (!content || !icon) return;
        
        const isOpen = !content.classList.contains('hidden');
        
        // Close all others
        document.querySelectorAll('[id^="faq-content-"]').forEach(el => el.classList.add('hidden'));
        document.querySelectorAll('[id^="faq-icon-"]').forEach(el => el.classList.remove('rotate-180'));
        
        // Toggle current
        if (!isOpen) {
            content.classList.remove('hidden');
            icon.classList.add('rotate-180');
        }
    }
};

// ============================================
// MOBILE NAVIGATION
// ============================================

const MobileNav = {
    /**
     * Toggle mobile menu
     */
    toggle() {
        const menu = document.getElementById('mobile-menu');
        if (menu) {
            menu.classList.toggle('hidden');
        }
    },
    
    /**
     * Close mobile menu
     */
    close() {
        const menu = document.getElementById('mobile-menu');
        if (menu) {
            menu.classList.add('hidden');
        }
    }
};

// ============================================
// PRODUCT DATA
// ============================================

const Products = {
    dairy: [
        { id: 'd1', name: 'Fresh Milk 1L', price: 3.49, image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400' },
        { id: 'd2', name: 'Greek Yogurt', price: 4.99, image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400' },
        { id: 'd3', name: 'Cheddar Cheese', price: 5.99, image: 'https://images.unsplash.com/photo-1683314573422-649a3c6ad784?w=400' },
        { id: 'd4', name: 'Butter 250g', price: 3.99, image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400' },
        { id: 'd5', name: 'Cream Cheese', price: 2.99, image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400' },
        { id: 'd6', name: 'Mozzarella', price: 4.49, image: 'https://images.unsplash.com/photo-1633253037246-12bb11ff545a?w=400' }
    ],
    
    vegetables: [
        { id: 'v1', name: 'Fresh Tomatoes', price: 2.99, image: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400' },
        { id: 'v2', name: 'Organic Carrots', price: 1.99, image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400' },
        { id: 'v3', name: 'Broccoli', price: 2.49, image: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=400' },
        { id: 'v4', name: 'Bell Peppers', price: 3.49, image: 'https://images.unsplash.com/photo-1601648764658-cf37e8c89b70?w=400' },
        { id: 'v5', name: 'Spinach', price: 2.29, image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400' },
        { id: 'v6', name: 'Cucumber', price: 1.49, image: 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=400' }
    ],
    
    bread: [
        { id: 'b1', name: 'Sourdough Bread', price: 4.99, image: 'https://images.unsplash.com/photo-1686154596696-d6f594a98af9?w=400' },
        { id: 'b2', name: 'Whole Wheat Bread', price: 3.99, image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400' },
        { id: 'b3', name: 'Baguette', price: 2.99, image: 'https://images.unsplash.com/photo-1597079910443-60c43fc4f729?w=400' },
        { id: 'b4', name: 'Croissants (4pk)', price: 5.99, image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400' },
        { id: 'b5', name: 'Muffins (6pk)', price: 6.99, image: 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=400' },
        { id: 'b6', name: 'Bagels (6pk)', price: 4.49, image: 'https://images.unsplash.com/photo-1610735458851-bf3be7078588?w=400' }
    ],
    
    cakes: [
        { id: 'c1', name: 'Chocolate Cake', price: 24.99, image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400' },
        { id: 'c2', name: 'Cheesecake', price: 22.99, image: 'https://images.unsplash.com/photo-1695088957420-c3b97d1f1138?w=400' },
        { id: 'c3', name: 'Cupcakes (6pk)', price: 12.99, image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?w=400' },
        { id: 'c4', name: 'Tiramisu', price: 18.99, image: 'https://images.unsplash.com/photo-1766232333746-b0a2697d6d0d?w=400' },
        { id: 'c5', name: 'Apple Pie', price: 16.99, image: 'https://plus.unsplash.com/premium_photo-1669557209263-94abeebafcdd?w=400' },
        { id: 'c6', name: 'Donuts (6pk)', price: 9.99, image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400' }
    ],
    
    fruits: [
        { id: 'f1', name: 'Fresh Apples (1kg)', price: 4.99, image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400' },
        { id: 'f2', name: 'Bananas (1kg)', price: 2.99, image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400' },
        { id: 'f3', name: 'Fresh Oranges', price: 3.99, image: 'https://images.unsplash.com/photo-1591171551239-80a5eddd627a?w=400' },
        { id: 'f4', name: 'Strawberries', price: 5.99, image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400' },
        { id: 'f5', name: 'Grapes (1kg)', price: 6.99, image: 'https://images.unsplash.com/photo-1631299106224-aae61c217164?w=400' },
        { id: 'f6', name: 'Watermelon', price: 7.99, image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400' }
    ],
    
    frozenMeat: [
        { id: 'm1', name: 'Chicken Breast', price: 8.99, image: 'https://images.unsplash.com/photo-1682991136736-a2b44623eeba?w=400' },
        { id: 'm2', name: 'Ground Beef', price: 7.99, image: 'https://plus.unsplash.com/premium_photo-1670357599582-de7232e949a0?w=400' },
        { id: 'm3', name: 'Turkey Breast', price: 9.99, image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400' },
        { id: 'm4', name: 'Pork Chops', price: 6.99, image: 'https://www.tastingtable.com/img/gallery/15-pork-chop-recipes-to-incorporate-into-your-dinner-rotation/intro-1702914529.jpg?w=400' },
        { id: 'm5', name: 'Lamb Chops', price: 14.99, image: 'https://png.pngtree.com/background/20230614/original/pngtree-fresh-lamb-chops-on-a-wooden-board-with-herbs-picture-image_3462373.jpg?w=400' },
        { id: 'm6', name: 'Chicken Wings', price: 5.99, image: 'https://5.imimg.com/data5/SELLER/Default/2024/1/374609280/IK/YY/JR/77689983/chicken-wings-fresh-chilled-frozen-1000x1000.jpg?w=400' }
    ],
    
    frozenFish: [
        { id: 'fi1', name: 'Salmon Fillet', price: 12.99, image: 'https://images.unsplash.com/photo-1499125562588-29fb8a56b5d5?w=400' },
        { id: 'fi2', name: 'Tuna Steak', price: 14.99, image: 'https://images.squarespace-cdn.com/content/v1/6182e1cc5d2bb96c552f45f4/22bde784-6982-44b1-9fce-623f8cd4f378/fresh-tuna.jpeg?w=400' },
        { id: 'fi3', name: 'Cod Fillet', price: 10.99, image: 'https://thefreshlobstercompany.com/wp-content/uploads/2015/05/Cod-Fillet.jpg?w=400' },
        { id: 'fi4', name: 'Shrimp', price: 13.99, image: 'https://images.unsplash.com/photo-1550951791-cbf1ff280109?w=400' },
        { id: 'fi5', name: 'Fish Fingers', price: 6.99, image: 'https://snackfax.com/wp-content/uploads/2023/05/fish-fingers-crunchy.png?w=400' },
        { id: 'fi6', name: 'Calamari', price: 11.99, image: 'https://www.aldiyaan.com/images/squid-img-2.jpg?w=400' }
    ]
};

// ============================================
// PRODUCT RENDERING
// ============================================

function renderProducts(category, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const products = Products[category] || [];
    
    container.innerHTML = products.map(product => `
        <div class="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-2xl hover:scale-105 transition-all duration-300 group">
            <div class="relative overflow-hidden">
                <img src="${product.image}" alt="${product.name}" 
                     class="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500">
                <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300"></div>
            </div>
            <div class="p-5">
                <h3 class="font-semibold text-gray-800 text-lg mb-2">${product.name}</h3>
                <div class="flex items-center justify-between">
                    <span class="text-orange-500 font-bold text-xl">${formatPrice(product.price)}</span>
                    <button onclick='Cart.add(${JSON.stringify(product).replace(/'/g, "&#39;")})' 
                            class="bg-green-500 text-white px-4 py-2 rounded-full hover:bg-green-600 hover:shadow-lg transform hover:-translate-y-1 transition-all duration-300 flex items-center gap-2">
                        <i class="fas fa-cart-plus"></i>
                        <span>Add</span>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// ============================================
// CHECKOUT SYSTEM
// ============================================

const Checkout = {
    /**
     * Process checkout
     */
    process(formData) {
        const cart = Cart.get();
        
        if (cart.length === 0) {
            showToast('Your cart is empty!', 'error');
            return false;
        }
        
        // Simulate order processing
        const order = {
            id: generateId(),
            items: cart,
            total: Cart.getTotal(),
            shipping: 5.99,
            customer: formData,
            date: new Date().toISOString(),
            status: 'confirmed'
        };
        
        // Save order to history
        const orders = JSON.parse(localStorage.getItem('shopeasy_orders') || '[]');
        orders.push(order);
        localStorage.setItem('shopeasy_orders', JSON.stringify(orders));
        
        // Clear cart
        Cart.clear();
        
        return order;
    }
};

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Initialize cart badge
    Cart.updateBadge();
    
    // Update auth UI
    Auth.updateUI();
    
    // Initialize chatbot
    Chatbot.init();
    
    // Render cart if on cart pages
    Cart.render();
    
    // Render products for category pages
    renderProducts('dairy', 'dairy-products');
    renderProducts('vegetables', 'vegetables-products');
    renderProducts('bread', 'bread-products');
    renderProducts('cakes', 'cakes-products');
    renderProducts('fruits', 'fruits-products');
    renderProducts('frozenMeat', 'meat-products');
    renderProducts('frozenFish', 'fish-products');
    
    // Setup form handlers
    setupForms();
});

// ============================================
// FORM HANDLERS
// ============================================

function setupForms() {
    // Signup Form
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            Validation.clearAllErrors('signup-form');
            
            const name = document.getElementById('signup-name').value.trim();
            const email = document.getElementById('signup-email').value.trim();
            const password = document.getElementById('signup-password').value;
            const confirmPassword = document.getElementById('signup-confirm').value;
            
            let isValid = true;
            
            if (!name) {
                Validation.showError('signup-name', 'Name is required');
                isValid = false;
            }
            
            if (!email) {
                Validation.showError('signup-email', 'Email is required');
                isValid = false;
            } else if (!Validation.isValidEmail(email)) {
                Validation.showError('signup-email', 'Please enter a valid email');
                isValid = false;
            }
            
            if (!password) {
                Validation.showError('signup-password', 'Password is required');
                isValid = false;
            } else if (!Validation.isValidPassword(password)) {
                Validation.showError('signup-password', 'Password must be at least 6 characters');
                isValid = false;
            }
            
            if (password !== confirmPassword) {
                Validation.showError('signup-confirm', 'Passwords do not match');
                isValid = false;
            }
            
            if (isValid) {
                const result = Auth.register({ name, email, password });
                if (result.success) {
                    showToast(result.message);
                    setTimeout(() => window.location.href = 'account.html', 1500);
                } else {
                    showToast(result.message, 'error');
                }
            }
        });
    }
    
    // Login Form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            Validation.clearAllErrors('login-form');
            
            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;
            
            let isValid = true;
            
            if (!email) {
                Validation.showError('login-email', 'Email is required');
                isValid = false;
            }
            
            if (!password) {
                Validation.showError('login-password', 'Password is required');
                isValid = false;
            }
            
            if (isValid) {
                const result = Auth.login(email, password);
                if (result.success) {
                    showToast(result.message);
                    setTimeout(() => window.location.href = 'account.html', 1500);
                } else {
                    showToast(result.message, 'error');
                }
            }
        });
    }
    
    // Contact Form
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            Validation.clearAllErrors('contact-form');
            
            const name = document.getElementById('contact-name').value.trim();
            const email = document.getElementById('contact-email').value.trim();
            const subject = document.getElementById('contact-subject').value.trim();
            const message = document.getElementById('contact-message').value.trim();
            
            let isValid = true;
            
            if (!name) {
                Validation.showError('contact-name', 'Name is required');
                isValid = false;
            }
            
            if (!email) {
                Validation.showError('contact-email', 'Email is required');
                isValid = false;
            } else if (!Validation.isValidEmail(email)) {
                Validation.showError('contact-email', 'Please enter a valid email');
                isValid = false;
            }
            
            if (!subject) {
                Validation.showError('contact-subject', 'Subject is required');
                isValid = false;
            }
            
            if (!message) {
                Validation.showError('contact-message', 'Message is required');
                isValid = false;
            }
            
            if (isValid) {
                showToast('Message sent successfully! We will get back to you soon.');
                contactForm.reset();
            }
        });
    }
    
    // Checkout Form
    const checkoutForm = document.getElementById('checkout-form');
    if (checkoutForm) {
        // Check if cart is empty
        if (Cart.get().length === 0) {
            showToast('Your cart is empty! Please add items before checkout.', 'error');
            setTimeout(() => window.location.href = 'homepage1.html', 2000);
            return;
        }
        
        checkoutForm.addEventListener('submit', function(e) {
            e.preventDefault();
            Validation.clearAllErrors('checkout-form');
            
            const formData = {
                firstName: document.getElementById('checkout-firstname').value.trim(),
                lastName: document.getElementById('checkout-lastname').value.trim(),
                email: document.getElementById('checkout-email').value.trim(),
                phone: document.getElementById('checkout-phone').value.trim(),
                address: document.getElementById('checkout-address').value.trim(),
                city: document.getElementById('checkout-city').value.trim(),
                zip: document.getElementById('checkout-zip').value.trim(),
                cardNumber: document.getElementById('checkout-card').value.trim(),
                cardExpiry: document.getElementById('checkout-expiry').value.trim(),
                cardCvv: document.getElementById('checkout-cvv').value.trim()
            };
            
            let isValid = true;
            
            // Validate required fields
            if (!formData.firstName) {
                Validation.showError('checkout-firstname', 'First name is required');
                isValid = false;
            }
            
            if (!formData.lastName) {
                Validation.showError('checkout-lastname', 'Last name is required');
                isValid = false;
            }
            
            if (!formData.email) {
                Validation.showError('checkout-email', 'Email is required');
                isValid = false;
            } else if (!Validation.isValidEmail(formData.email)) {
                Validation.showError('checkout-email', 'Please enter a valid email');
                isValid = false;
            }
            
            if (!formData.phone) {
                Validation.showError('checkout-phone', 'Phone is required');
                isValid = false;
            }
            
            if (!formData.address) {
                Validation.showError('checkout-address', 'Address is required');
                isValid = false;
            }
            
            if (!formData.city) {
                Validation.showError('checkout-city', 'City is required');
                isValid = false;
            }
            
            if (!formData.zip) {
                Validation.showError('checkout-zip', 'ZIP code is required');
                isValid = false;
            }
            
            if (!formData.cardNumber) {
                Validation.showError('checkout-card', 'Card number is required');
                isValid = false;
            }
            
            if (!formData.cardExpiry) {
                Validation.showError('checkout-expiry', 'Expiry date is required');
                isValid = false;
            }
            
            if (!formData.cardCvv) {
                Validation.showError('checkout-cvv', 'CVV is required');
                isValid = false;
            }
            
            if (isValid) {
                const order = Checkout.process(formData);
                if (order) {
                    showToast(`Order #${order.id} confirmed! Thank you for shopping.`);
                    setTimeout(() => window.location.href = 'homepage1.html', 3000);
                }
            }
        });
    }
    
    // Chatbot Form
    const chatbotForm = document.getElementById('chatbot-form');
    if (chatbotForm) {
        chatbotForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const input = document.getElementById('chatbot-input');
            if (input) {
                Chatbot.send(input.value);
                input.value = '';
            }
        });
    }
}

// ============================================
// SOCIAL LOGIN PLACEHOLDERS
// ============================================

function googleLogin() {
    showToast('Google login coming soon!', 'info');
}

function facebookLogin() {
    showToast('Facebook login coming soon!', 'info');
}

// ============================================
// EXPORT FOR GLOBAL ACCESS
// ============================================

window.Cart = Cart;
window.Auth = Auth;
window.Chatbot = Chatbot;
window.FAQ = FAQ;
window.MobileNav = MobileNav;
window.Validation = Validation;
window.googleLogin = googleLogin;
window.facebookLogin = facebookLogin;
