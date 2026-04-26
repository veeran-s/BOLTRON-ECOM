// ====== PRODUCTS (ADMIN + FRONT SHARED) ======

/**
 * Load products from localStorage (key: boltronProducts).
 * If empty/invalid, fallback to default static list (your current products array).
 */
function loadStoreProducts() {
  try {
    const raw = localStorage.getItem("boltronProducts");
    const list = raw ? JSON.parse(raw) : [];
    if (Array.isArray(list) && list.length) {
      // map admin structure -> front-end structure if needed
      return list.map((p, idx) => ({
        id: p.id || idx + 1,
        name: p.name,
        emoji: p.emoji || "📦",
        price: p.price,
        old: p.old || null,
        badge: p.badge || "new",
        badgeText: p.badgeText || p.badge || "New",
        rating: p.rating || "★★★★☆ (100)",
        cat: p.cat || (p.category ? p.category.toLowerCase() : "accessory"),
      }));
    }
  } catch (e) {
    console.warn("Error reading boltronProducts, using defaults.", e);
  }

  // Fallback: your original static products array
  const defaults = [
    {
      id: 1,
      name: "Smartphone Pro X",
      emoji: "📱",
      price: 12999,
      old: 14999,
      badge: "offer",
      badgeText: "10% off",
      rating: "★★★★☆ (284)",
      cat: "mobile",
    },
    {
      id: 2,
      name: "Laptop Ultra 15",
      emoji: "💻",
      price: 45999,
      old: 52000,
      badge: "new",
      badgeText: "New",
      rating: "★★★★★ (112)",
      cat: "laptop",
    },
    {
      id: 3,
      name: "Wireless Headphones",
      emoji: "🎧",
      price: 1499,
      old: 1999,
      badge: "offer",
      badgeText: "25% off",
      rating: "★★★★☆ (540)",
      cat: "audio",
    },
    {
      id: 4,
      name: "Smart Watch S2",
      emoji: "⌚",
      price: 3999,
      old: 4999,
      badge: "trend",
      badgeText: "Trending",
      rating: "★★★★☆ (198)",
      cat: "watch",
    },
    {
      id: 5,
      name: "DSLR Camera 4K",
      emoji: "📷",
      price: 32500,
      old: null,
      badge: "hot",
      badgeText: "Hot",
      rating: "★★★★★ (87)",
      cat: "camera",
    },
    {
      id: 6,
      name: 'Gaming Monitor 27"',
      emoji: "🖥️",
      price: 18999,
      old: 22000,
      badge: "offer",
      badgeText: "15% off",
      rating: "★★★★☆ (321)",
      cat: "accessory",
    },
    {
      id: 7,
      name: "65W Fast Charger",
      emoji: "🔌",
      price: 799,
      old: 1200,
      badge: "new",
      badgeText: "New",
      rating: "★★★☆☆ (673)",
      cat: "accessory",
    },
    {
      id: 8,
      name: "Power Bank 20000mAh",
      emoji: "🔋",
      price: 1299,
      old: 1799,
      badge: "trend",
      badgeText: "Popular",
      rating: "★★★★☆ (450)",
      cat: "accessory",
    },
    {
      id: 9,
      name: "TWS Earbuds Pro",
      emoji: "🎵",
      price: 2499,
      old: 3499,
      badge: "offer",
      badgeText: "28% off",
      rating: "★★★★★ (215)",
      cat: "audio",
    },
    {
      id: 10,
      name: 'Tab Ultra 10.5"',
      emoji: "📱",
      price: 22999,
      old: 27000,
      badge: "new",
      badgeText: "New",
      rating: "★★★★☆ (134)",
      cat: "tablet",
    },
    {
      id: 11,
      name: "Mechanical Keyboard",
      emoji: "⌨️",
      price: 3499,
      old: 4500,
      badge: "hot",
      badgeText: "Hot",
      rating: "★★★★☆ (289)",
      cat: "accessory",
    },
    {
      id: 12,
      name: "USB-C Hub 7-in-1",
      emoji: "🔌",
      price: 1899,
      old: 2500,
      badge: "offer",
      badgeText: "24% off",
      rating: "★★★★☆ (178)",
      cat: "accessory",
    },
  ];

  return defaults;
}

// global state
let allProducts = loadStoreProducts();
let currentCategory = "all";
let searchQuery = "";

// ====== CART HELPERS (boltronCart) ======

function loadCart() {
  try {
    const raw = localStorage.getItem("boltronCart");
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("boltronCart", JSON.stringify(cart));
}

function getCartCount(cart) {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function updateCartCountUI(cartOptional) {
  const el = document.getElementById("cart-count");
  if (!el) return;
  const cart = cartOptional || loadCart();
  el.textContent = getCartCount(cart);
}

// ====== BADGE + PRODUCTS RENDER ======

function getBadgeClass(badge) {
  return (
    {
      offer: "badge-offer",
      new: "badge-new",
      hot: "badge-hot",
      trend: "badge-trend",
    }[badge] || "badge-new"
  );
}

function renderProducts() {
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  const filtered = allProducts.filter((p) => {
    const matchCat = currentCategory === "all" || p.cat === currentCategory;
    const matchSearch = p.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML =
      '<div style="grid-column:1/-1;text-align:center;padding:40px;color:#6b7280;">No products found. Try a different search!</div>';
    return;
  }

  grid.innerHTML = filtered
    .map((p) => {
      const discount = p.old ? Math.round((1 - p.price / p.old) * 100) : null;
      return `
        <div class="product-card">
          <div class="product-img">${p.emoji}</div>
          <span class="badge ${getBadgeClass(p.badge)}">${p.badgeText}</span>
          <div class="product-name">${p.name}</div>
          <div class="product-rating">${p.rating}</div>
          <div class="price-row">
            <span class="price">₹${p.price.toLocaleString("en-IN")}</span>
            ${
              p.old
                ? `<span class="price-old">₹${p.old.toLocaleString(
                    "en-IN",
                  )}</span>`
                : ""
            }
            ${discount ? `<span class="discount">-${discount}%</span>` : ""}
          </div>
          <button class="add-btn" id="btn-${p.id}" onclick="addToCart(${
            p.id
          })">Add to Cart</button>
        </div>
      `;
    })
    .join("");
}

// ====== ADD TO CART ======

function addToCart(id) {
  const product = allProducts.find((p) => p.id === id);
  if (!product) return;

  const cart = loadCart();
  const existing = cart.find((item) => item.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      qty: 1,
    });
  }

  saveCart(cart);
  updateCartCountUI(cart);

  const btn = document.getElementById("btn-" + id);
  if (!btn) return;
  btn.textContent = "✓ Added!";
  btn.classList.add("added");
  setTimeout(() => {
    btn.textContent = "Add to Cart";
    btn.classList.remove("added");
  }, 1800);
  showToast("Item added to cart!");
}

// ====== FILTERS + SEARCH ======

function filterByCategory(cat, el) {
  currentCategory = cat;
  document
    .querySelectorAll(".cat-pill")
    .forEach((pill) => pill.classList.remove("active"));
  el.classList.add("active");
  renderProducts();
}

function filterProducts() {
  const input = document.getElementById("search-input");
  searchQuery = input ? input.value : "";
  renderProducts();
}

// ====== TOAST ======

function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2200);
}

// ====== INITIALIZE ======

document.addEventListener("DOMContentLoaded", () => {
  // re-load every time in case admin added new products
  allProducts = loadStoreProducts();
  renderProducts();
  updateCartCountUI();
});
