/**
 * iSound Cart System
 * Manages cart state in localStorage and UI rendering in cart.html.
 */

(function() {
  'use strict';

  const CART_KEY = 'isound_cart';

  // --- State Management ---
  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartIconCount();
  }

  function addToCart(product) {
    const cart = getCart();
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }
    saveCart(cart);
  }

  function updateQuantity(id, change) {
    let cart = getCart();
    const item = cart.find(i => i.id === id);
    if (item) {
      item.quantity += change;
      if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== id);
      }
      saveCart(cart);
      renderCartPage();
    }
  }

  function removeFromCart(id) {
    let cart = getCart();
    cart = cart.filter(i => i.id !== id);
    saveCart(cart);
    renderCartPage();
  }
  
  // --- UI Update & Injection ---
  function updateCartIconCount() {
    const count = getCart().reduce((acc, item) => acc + item.quantity, 0);
    const badge = document.getElementById('cart-badge-count');
    if (badge) badge.textContent = count;
  }

  // Inject a sticky cart button into all pages except the cart and checkout page
  function injectStickyCartBtn() {
    if (window.location.pathname.includes('cart.html') || window.location.pathname.includes('checkout.html')) return;
    if (document.getElementById('isound-sticky-cart')) return;

    const btn = document.createElement('a');
    btn.id = 'isound-sticky-cart';
    btn.href = 'cart.html';
    btn.style.cssText = `
      position: fixed;
      bottom: 30px;
      right: 30px;
      background: linear-gradient(135deg, #a78bfa, #8b5cf6);
      color: white;
      text-decoration: none;
      padding: 15px 25px;
      border-radius: 50px;
      font-size: 16px;
      font-weight: bold;
      box-shadow: 0 4px 15px rgba(0,0,0,0.3);
      z-index: 9999;
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: 'Inter', sans-serif;
    `;
    
    btn.innerHTML = `
      🛒 Кошик <span id="cart-badge-count" style="background: white; color: #8b5cf6; padding: 2px 8px; border-radius: 12px; font-size: 14px;">0</span>
    `;
    
    document.body.appendChild(btn);
    updateCartIconCount();
  }

  // --- Cart Page Rendering ---
  function renderCartPage() {
    const container = document.getElementById('cart-content');
    const summary = document.getElementById('cart-summary');
    const totalEl = document.getElementById('cart-total');
    if (!container) return; // Not on cart page

    const cart = getCart();

    if (cart.length === 0) {
      container.innerHTML = `
        <div class="empty-cart-msg">
          <h2>Ваш кошик порожній</h2>
          <a href="index.html" class="continue-shopping">← Повернутися до покупок</a>
        </div>
      `;
      summary.style.display = 'none';
      return;
    }

    let total = 0;
    container.innerHTML = cart.map(item => {
      total += item.price * item.quantity;
      return `
        <div class="cart-item">
          <div class="cart-item-info">
            <div class="item-name">${item.name}</div>
            <div class="item-price">${item.price} грн</div>
          </div>
          <div class="cart-controls">
            <button class="qty-btn" onclick="IsoundCart.updateQuantity('${item.id}', -1)">-</button>
            <span class="qty-display">${item.quantity}</span>
            <button class="qty-btn" onclick="IsoundCart.updateQuantity('${item.id}', 1)">+</button>
            <button class="remove-btn" onclick="IsoundCart.removeFromCart('${item.id}')">Видалити</button>
          </div>
        </div>
      `;
    }).join('');

    totalEl.textContent = total;
    summary.style.display = 'block';
  }

  // --- Hijack "Замовити" Links on Main Pages ---
  function initAddToCartListeners() {
    // We look for links pointing to contact page or any "Замовити" button
    document.querySelectorAll('a').forEach(el => {
      const text = el.textContent.trim().toLowerCase();
      if (text === 'замовити' || text === 'додати в кошик') {
        el.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();

          // Try to derive product details from DOM context
          // Since it's Wix, standard DOM traversal is tricky. 
          // We'll fall back to generic item if we can't find sibling info.
          let price = 1000;
          let name = 'Товар Apple (уточнення)';
          
          const section = el.closest('section') || el.closest('.StylableButton2545352419__root'); // Guessing typical wix wrappers
          if (section) {
            // Very rudimentary extraction based on known formats in index.html like "950 грн."
            const textContent = section.textContent;
            const priceMatch = textContent.match(/(\d+)\s*грн/i);
            if (priceMatch) price = parseInt(priceMatch[1], 10);
            
            const nameMatch = textContent.match(/(AirPods[^<0-9]*\d?|Apple Watch[^<0-9]*\d?)/i);
            if (nameMatch) name = nameMatch[1].trim();
          }

          const id = name.replace(/\s+/g, '-').toLowerCase() + '-' + price;

          addToCart({ id, name, price });
          
          // Visual feedback
          const origText = el.textContent;
          el.textContent = '✓ Додано';
          el.style.backgroundColor = '#34d399'; // Greenish
          setTimeout(() => {
            el.textContent = origText;
            el.style.backgroundColor = '';
          }, 2000);
        });
      }
    });
  }

  // Expose methods for inline handlers in cart.html
  window.IsoundCart = {
    updateQuantity,
    removeFromCart
  };

  // Init
  document.addEventListener('DOMContentLoaded', () => {
    injectStickyCartBtn();
    renderCartPage();
    // Use a slight timeout to wait for Wix rendering if it's dynamic
    setTimeout(initAddToCartListeners, 500);
  });

})();
