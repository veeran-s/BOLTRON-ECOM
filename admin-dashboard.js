// --- Products storage helpers (localStorage) ---
function loadAdminProducts() {
  try {
    const raw = localStorage.getItem("boltronProducts");
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveAdminProducts(list) {
  localStorage.setItem("boltronProducts", JSON.stringify(list));
}

// --- Stats: update top cards based on products ---
function updateAdminStats() {
  const products = loadAdminProducts();
  const totalEl = document.getElementById("stat-total-products");
  const catEl = document.getElementById("stat-categories");

  if (totalEl) totalEl.textContent = products.length;

  if (catEl) {
    const cats = new Set(products.map((p) => p.category));
    catEl.textContent = cats.size;
  }
}

// --- Render product table on admin dashboard ---
function renderAdminProducts() {
  const tbody = document.getElementById("admin-products-body");
  if (!tbody) return;

  const products = loadAdminProducts();
  tbody.innerHTML = "";

  if (!products.length) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td colspan="7" style="font-size:13px; color:#6b7280; text-align:center;">
        No products added yet. Use "Add Product" to create stock items.
      </td>
    `;
    tbody.appendChild(tr);
    updateAdminStats();
    return;
  }

  products.forEach((p, index) => {
    const tr = document.createElement("tr");

    const badgeClass =
      p.badge === "offer"
        ? "badge-offer"
        : p.badge === "new"
          ? "badge-new"
          : p.badge === "hot"
            ? "badge-hot"
            : "badge-trend";

    const badgeText = p.badgeText || (p.badge || "").toUpperCase();

    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${p.name}</td>
      <td>${p.category}</td>
      <td>₹${p.price}</td>
      <td><span class="badge-pill ${badgeClass}">${badgeText}</span></td>
      <td>
        <span class="status-pill">
          ${p.status || "Active"}
        </span>
      </td>
      <td>
        <button
          type="button"
          class="admin-delete-btn"
          data-index="${index}"
        >
          Delete
        </button>
      </td>
    `;

    tbody.appendChild(tr);
  });

  updateAdminStats();
}

// --- Add Product modal handlers ---
function openAddProduct() {
  const backdrop = document.getElementById("modal-backdrop");
  if (backdrop) backdrop.classList.add("show");
}

function closeAddProduct() {
  const backdrop = document.getElementById("modal-backdrop");
  if (backdrop) backdrop.classList.remove("show");

  const form = document.getElementById("add-product-form");
  const error = document.getElementById("modal-error");
  if (form) form.reset();
  if (error) error.textContent = "";
}

// Handle Add Product submit
function handleAddProduct(event) {
  event.preventDefault();

  const name = document.getElementById("p-name").value.trim();
  const cat = document.getElementById("p-cat").value;
  const price = parseInt(document.getElementById("p-price").value, 10);
  const badge = document.getElementById("p-badge").value;
  const badgeText = document.getElementById("p-badge-text").value.trim();
  const status = document.getElementById("p-status").value;
  const error = document.getElementById("modal-error");

  if (!name || !price || price <= 0) {
    if (error) {
      error.textContent = "Please enter a valid name and price.";
    }
    return;
  }

  const products = loadAdminProducts();

  products.push({
    name,
    category: cat,
    price,
    badge,
    badgeText,
    status,
  });

  saveAdminProducts(products);
  renderAdminProducts();
  closeAddProduct();
}

// --- DELETE product (event delegation) ---
document.addEventListener("click", (event) => {
  const target = event.target;

  if (target.classList.contains("admin-delete-btn")) {
    const index = parseInt(target.getAttribute("data-index"), 10);
    if (isNaN(index)) return;

    const ok = confirm("Delete this product from stock?");
    if (!ok) return;

    const products = loadAdminProducts();
    products.splice(index, 1);
    saveAdminProducts(products);
    renderAdminProducts();
  }
});

// Initial render when page loads
document.addEventListener("DOMContentLoaded", () => {
  renderAdminProducts();
});
