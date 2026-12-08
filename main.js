const API_BASE = '/api';
const productPhotos = {
  lipstick: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80',
  foundation: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=80',
  eyeshadow: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=800&q=80',
  mascara: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
  default: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80'
};

function getAuthToken() {
  return localStorage.getItem('bille_token');
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('bille_user'));
  } catch {
    return null;
  }
}

function getLocalCart() {
  try {
    const cart = JSON.parse(localStorage.getItem('bille_cart') || '[]');
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
}

function formatPrice(price) {
  return '$' + Number(price || 0).toFixed(2);
}

function escapeHTML(value) {
  return String(value || '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

document.addEventListener('DOMContentLoaded', () => {
  updateHeaderState();
  loadProducts();
});

function updateHeaderState() {
  const user = getUser();
  const userNav = document.getElementById('userNav');
  if (user && userNav) {
    userNav.textContent = user.name || 'My account';
    userNav.href = '#';
    userNav.title = 'Sign out';
    userNav.onclick = (event) => {
      event.preventDefault();
      localStorage.removeItem('bille_token');
      localStorage.removeItem('bille_user');
      window.location.reload();
    };
  }

  const countEl = document.getElementById('cartCount');
  if (countEl) {
    countEl.textContent = getLocalCart().reduce((sum, item) => sum + Number(item.qty || 0), 0);
  }
}

async function loadProducts() {
  const container = document.getElementById('featuredProducts') || document.getElementById('shopProducts');
  if (!container) return;

  let products = getDemoProducts();
  try {
    const response = await fetch(`${API_BASE}/products`);
    if (!response.ok) throw new Error('Product service is unavailable');
    const data = await response.json();
    if (Array.isArray(data.products) && data.products.length > 0) products = data.products;
  } catch {
    // Keep the storefront usable from a local browser or when the API is offline.
  }

  window.__productsCache = products;
  container.innerHTML = products.map(createProductCard).join('');
  container.querySelectorAll('.add-to-cart-btn').forEach((button) => {
    button.addEventListener('click', () => addToCart(button.dataset.productId));
  });
}

function getProductImage(product) {
  const uploadedImage = product.images && product.images[0];
  if (typeof uploadedImage === 'string') return uploadedImage;
  if (uploadedImage && uploadedImage.url) return uploadedImage.url;
  const category = String(product.category || '').toLowerCase();
  return productPhotos[category] || productPhotos.default;
}

function createProductCard(product) {
  const id = product._id || product.id || product.name;
  const image = getProductImage(product);
  return `
    <article class="product-card">
      <div class="product-image">
        <img src="${escapeHTML(image)}" alt="${escapeHTML(product.name)}" loading="lazy">
      </div>
      <div class="product-info">
        <div class="product-category">${escapeHTML(product.category || 'Beauty')}</div>
        <h3 class="product-name">${escapeHTML(product.name)}</h3>
        <div class="product-price">
          <span class="current-price">${formatPrice(product.price)}</span>
          <span class="stars" aria-label="Rated 5 out of 5">★★★★★</span>
        </div>
        <button type="button" class="add-to-cart-btn" data-product-id="${escapeHTML(id)}">Add to bag</button>
      </div>
    </article>
  `;
}

async function addToCart(id) {
  const product = (window.__productsCache || getDemoProducts()).find((item) => String(item._id || item.id || item.name) === String(id));
  if (!product) return;

  const image = getProductImage(product);
  const cart = getLocalCart();
  const existingItem = cart.find((item) => item._id === id);
  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({ _id: id, name: product.name, price: product.price, image, qty: 1 });
  }
  localStorage.setItem('bille_cart', JSON.stringify(cart));
  updateHeaderState();

  const token = getAuthToken();
  if (token) {
    try {
      const response = await fetch(`${API_BASE}/cart`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId: id, name: product.name, price: product.price, quantity: 1 })
      });
      if (!response.ok) throw new Error('Cart service is unavailable');
    } catch {
      // The local cart remains available when the API cannot be reached.
    }
  }

  alert(`Added "${product.name}" to your bag.`);
}

function getDemoProducts() {
  return [
    { _id: '1', name: 'Velvet Matte Lipstick', category: 'Lipstick', price: 24.99 },
    { _id: '2', name: 'Silk Foundation SPF 30', category: 'Foundation', price: 39.99 },
    { _id: '3', name: 'Sunset Eyeshadow Palette', category: 'Eyeshadow', price: 49.99 },
    { _id: '4', name: 'Volume Boost Mascara', category: 'Mascara', price: 19.99 }
  ];
}
