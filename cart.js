document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  renderCheckout();
});

function readCart() {
  try {
    const cart = JSON.parse(localStorage.getItem('bille_cart') || '[]');
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
}

function escapeCartHTML(value) {
  return String(value || '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function renderCart() {
  const container = document.getElementById('cartItems');
  const totalEl = document.getElementById('total');
  if (!container || !totalEl) return;

  const cart = readCart();
  if (cart.length === 0) {
    container.innerHTML = '<p>Your bag is empty. <a href="shop.html" class="text-link">Continue shopping →</a></p>';
    totalEl.textContent = '$0.00';
    return;
  }

  let total = 0;
  container.innerHTML = cart.map((item, index) => {
    const subtotal = Number(item.price || 0) * Number(item.qty || 0);
    total += subtotal;
    return `
      <div class="cart-item-row">
        <div class="cart-product">
          <img class="cart-product-image" src="${escapeCartHTML(item.image || '')}" alt="" onerror="this.style.visibility='hidden'">
          <div>
            <strong>${escapeCartHTML(item.name)}</strong>
            <div class="cart-item-detail">${formatPrice(item.price)} &times; ${Number(item.qty || 0)}</div>
          </div>
        </div>
        <div class="cart-item-controls">
          <strong>${formatPrice(subtotal)}</strong>
          <button type="button" class="remove-btn" onclick="removeCartItem(${index})">Remove</button>
        </div>
      </div>
    `;
  }).join('');

  totalEl.textContent = formatPrice(total);
}

function removeCartItem(index) {
  const cart = readCart();
  cart.splice(index, 1);
  localStorage.setItem('bille_cart', JSON.stringify(cart));
  updateHeaderState();
  renderCart();
}

function renderCheckout() {
  const summaryEl = document.getElementById('checkoutSummary');
  const totalEl = document.getElementById('checkoutTotal');
  const form = document.getElementById('checkoutForm');
  if (!summaryEl || !totalEl || !form) return;

  const cart = readCart();
  const total = cart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);

  summaryEl.innerHTML = cart.length
    ? cart.map((item) => `<div class="summary-row"><span>${escapeCartHTML(item.name)} (&times;${Number(item.qty || 0)})</span><span>${formatPrice(Number(item.price || 0) * Number(item.qty || 0))}</span></div>`).join('')
    : '<p>Your bag is empty.</p>';
  totalEl.textContent = formatPrice(total);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (cart.length === 0) {
      alert('Your bag is empty.');
      return;
    }

    const token = getAuthToken();
    const shippingAddress = {
      fullName: document.getElementById('shipName').value,
      address: document.getElementById('shipAddress').value,
      city: document.getElementById('shipCity').value,
      postalCode: document.getElementById('shipPostal').value,
      country: document.getElementById('shipCountry').value
    };

    if (token) {
      try {
        const response = await fetch(`${API_BASE}/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ orderItems: cart, shippingAddress, totalPrice: total })
        });
        if (!response.ok) throw new Error('Order service is unavailable');
      } catch (error) {
        console.warn('Order could not be synced; completing in demo mode.', error);
      }
    }

    localStorage.removeItem('bille_cart');
    alert('Your order has been placed. Thank you for shopping with BILLE.');
    window.location.href = 'index.html';
  });
}
