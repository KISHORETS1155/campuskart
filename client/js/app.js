const API_BASE = "/api";

const getToken = () => localStorage.getItem("token");
const getUser = () => JSON.parse(localStorage.getItem("user") || "null");
const setAuth = (token, user) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};
const clearAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

function notify(message, type = "info") {
  let root = document.getElementById("notifyRoot");
  if (!root) {
    root = document.createElement("div");
    root.id = "notifyRoot";
    root.style.position = "fixed";
    root.style.top = "20px";
    root.style.right = "20px";
    root.style.zIndex = "1080";
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "10px";
    document.body.appendChild(root);
  }

  const colorMap = {
    success: "#198754",
    error: "#dc3545",
    warning: "#fd7e14",
    info: "#0d6efd",
  };

  const el = document.createElement("div");
  el.textContent = message;
  el.style.background = colorMap[type] || colorMap.info;
  el.style.color = "#fff";
  el.style.padding = "10px 14px";
  el.style.borderRadius = "10px";
  el.style.boxShadow = "0 8px 20px rgba(0,0,0,0.15)";
  el.style.fontSize = "14px";
  el.style.maxWidth = "300px";
  el.style.opacity = "0";
  el.style.transform = "translateY(-4px)";
  el.style.transition = "all 0.2s ease";
  root.appendChild(el);

  requestAnimationFrame(() => {
    el.style.opacity = "1";
    el.style.transform = "translateY(0)";
  });

  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(-4px)";
    setTimeout(() => el.remove(), 200);
  }, 2600);
}

function readRoleFromToken() {
  try {
    const token = getToken();
    if (!token) return "";
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.role || "";
  } catch (error) {
    return "";
  }
}

function currentRole() {
  return getUser()?.role || readRoleFromToken() || "";
}

function isAdminUser() {
  return currentRole() === "admin";
}

const categoryImageMap = {
  stationery: "/images/categories/STATIONERY.png",
  electronics: "/images/categories/ELECTRONICS.png",
  bags: "/images/categories/BAGS.png",
  lifestyle: "/images/categories/LIFESTYLE.png",
  "campus essentials": "/images/categories/CAMPUS ESSENTIALS.png",
  "lab essentials": "/images/categories/LAB ESSENTIALS.png",
  hostel: "/images/categories/LIFESTYLE.png",
};

function resolveProductImage(product = {}) {
  if (product.image) return product.image;
  const key = String(product.category || "").trim().toLowerCase();
  return categoryImageMap[key] || "/images/categories/STATIONERY.png";
}

async function apiRequest(url, options = {}) {
  // One helper for all API calls keeps headers/token logic in one place.
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${url}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      clearAuth();
      if (!window.location.pathname.includes("/pages/login.html")) {
        window.location.href = "/pages/login.html";
      }
    }
    throw new Error(data.message || "Request failed");
  }

  return data;
}

function navbarSetup() {
  const user = getUser();
  const navAuth = document.getElementById("navAuth");
  if (!navAuth) return;

  if (!user) {
    navAuth.innerHTML = `
      <a class="btn btn-outline-light btn-sm me-2" href="/pages/login.html">Login</a>
      <a class="btn btn-light btn-sm" href="/pages/register.html">Register</a>
    `;
    return;
  }

  const dashboardLink = isAdminUser()
    ? `<a class="btn btn-warning btn-sm me-2" href="/pages/admin-dashboard.html">Dashboard</a>`
    : "";

  navAuth.innerHTML = `
    ${dashboardLink}
    <span class="text-light me-2">Hi, ${user.name}</span>
    <button class="btn btn-light btn-sm" id="logoutBtn">Logout</button>
  `;

  const logoutBtn = document.getElementById("logoutBtn");
  logoutBtn?.addEventListener("click", () => {
    clearAuth();
    window.location.href = "/pages/login.html";
  });
}

function productCard(product, showActions = true) {
  const image = resolveProductImage(product);
  return `
    <div class="col-md-4 mb-4">
      <div class="card product-card h-100">
        <img src="${image}" class="card-img-top product-img" alt="${product.name}" />
        <div class="card-body d-flex flex-column">
          <p class="text-muted mb-1">${product.category}</p>
          <h5 class="card-title">${product.name}</h5>
          <p class="card-text small">${product.description.slice(0, 90)}...</p>
          <p class="fw-bold mb-3">Rs. ${product.price}</p>
          ${showActions ? `
            <div class="mt-auto d-flex gap-2">
              <a href="/pages/product-details.html?id=${product._id}" class="btn btn-outline-primary btn-sm">Details</a>
              ${isAdminUser() ? "" : `<button class="btn btn-primary btn-sm" onclick="addToCart('${product._id}')">Add to Cart</button>`}
            </div>
          ` : ""}
        </div>
      </div>
    </div>
  `;
}

async function loadProducts(containerId, query = "") {
  const container = document.getElementById(containerId);
  if (!container) return;

  try {
    const products = await apiRequest(`/products${query ? `?${query}` : ""}`);
    if (!products.length) {
      container.innerHTML = '<p class="text-muted">No products found.</p>';
      return;
    }
    container.innerHTML = products.map((p) => productCard(p)).join("");
  } catch (error) {
    container.innerHTML = `<p class="text-danger">${error.message}</p>`;
  }
}

async function loadProductDetails() {
  const target = document.getElementById("productDetails");
  if (!target) return;

  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    target.innerHTML = '<p class="text-danger">Product ID is missing.</p>';
    return;
  }

  try {
    const product = await apiRequest(`/products/${id}`);
    const image = resolveProductImage(product);
    target.innerHTML = `
      <div class="col-md-5">
        <img src="${image}" class="img-fluid rounded" alt="${product.name}" />
      </div>
      <div class="col-md-7">
        <p class="text-muted">${product.category}</p>
        <h2>${product.name}</h2>
        <p>${product.description}</p>
        <h4 class="mb-3">Rs. ${product.price}</h4>
        <p><strong>Stock:</strong> ${product.stock}</p>
        ${isAdminUser() ? `<span class="badge text-bg-secondary">Admin View</span>` : `<button class="btn btn-primary" onclick="addToCart('${product._id}')">Add to Cart</button>`}
      </div>
    `;
  } catch (error) {
    target.innerHTML = `<p class="text-danger">${error.message}</p>`;
  }
}

async function addToCart(productId) {
  if (isAdminUser()) {
    notify("Admin account cannot add items to cart. Use dashboard management.", "warning");
    return;
  }

  if (!getToken()) {
    notify("Please login first.", "warning");
    window.location.href = "/pages/login.html";
    return;
  }

  try {
    await apiRequest("/cart/add", {
      method: "POST",
      body: JSON.stringify({ product_id: productId, quantity: 1 }),
    });
    notify("Added to cart", "success");
  } catch (error) {
    notify(error.message, "error");
  }
}

async function loadCart() {
  const tbody = document.getElementById("cartBody");
  const totalBox = document.getElementById("cartTotal");
  if (!tbody || !totalBox) return;

  if (!getToken()) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center">Please login to view cart.</td></tr>';
    return;
  }

  if (isAdminUser()) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center">Admin accounts cannot use cart. Please use the admin dashboard.</td></tr>';
    totalBox.textContent = "Rs. 0";
    return;
  }

  try {
    const items = await apiRequest("/cart");
    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center">Cart is empty.</td></tr>';
      totalBox.textContent = "Rs. 0";
      return;
    }

    // Compute total from current cart state returned by backend.
    let total = 0;
    tbody.innerHTML = items
      .map((item, i) => {
        const sub = item.quantity * item.product_id.price;
        total += sub;
        return `
          <tr>
            <td>${i + 1}</td>
            <td>${item.product_id.name}</td>
            <td>Rs. ${item.product_id.price}</td>
            <td><input type="number" min="1" class="form-control form-control-sm" value="${item.quantity}" onchange="updateCartQty('${item.product_id._id}', this.value)" /></td>
            <td>Rs. ${sub}</td>
            <td><button class="btn btn-danger btn-sm" onclick="removeCartItem('${item.product_id._id}')">Remove</button></td>
          </tr>
        `;
      })
      .join("");

    totalBox.textContent = `Rs. ${total}`;
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-danger text-center">${error.message}</td></tr>`;
  }
}

async function updateCartQty(productId, qty) {
  try {
    await apiRequest("/cart/update", {
      method: "PUT",
      body: JSON.stringify({ product_id: productId, quantity: Number(qty) }),
    });
    loadCart();
  } catch (error) {
    notify(error.message, "error");
    loadCart();
  }
}

async function removeCartItem(productId) {
  try {
    await apiRequest(`/cart/remove/${productId}`, { method: "DELETE" });
    loadCart();
    notify("Item removed from cart", "success");
  } catch (error) {
    notify(error.message, "error");
  }
}

function setupSearchAndCategory() {
  const searchForm = document.getElementById("searchForm");
  const categorySelect = document.getElementById("categorySelect");

  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const search = document.getElementById("searchInput").value.trim();
      const queryCategory = new URLSearchParams(window.location.search).get("category");
      const category = categorySelect?.value || queryCategory || "";
      const query = new URLSearchParams({ ...(search ? { search } : {}), ...(category ? { category } : {}) }).toString();
      loadProducts("productsGrid", query);
    });
  }

  if (categorySelect) {
    categorySelect.addEventListener("change", () => {
      const search = document.getElementById("searchInput").value.trim();
      const queryCategory = new URLSearchParams(window.location.search).get("category");
      const category = categorySelect.value || queryCategory || "";
      const query = new URLSearchParams({ ...(search ? { search } : {}), ...(category ? { category } : {}) }).toString();
      loadProducts("productsGrid", query);
    });
  }
}

function setupRegisterForm() {
  const form = document.getElementById("registerForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.value,
      email: form.email.value,
      password: form.password.value,
    };

    try {
      const data = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setAuth(data.token, data.user);
      notify("Registration successful", "success");
      window.location.href = "/pages/product-listing.html";
    } catch (error) {
      notify(error.message, "error");
    }
  });
}

function setupLoginForm() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const isAdmin = form.role.value === "admin";
    const endpoint = isAdmin ? "/auth/admin-login" : "/auth/login";

    try {
      const data = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify({ email: form.email.value, password: form.password.value }),
      });

      if (isAdmin && data.user.role !== "admin") {
        notify("This is not an admin account.", "error");
        return;
      }

      if (!isAdmin && data.user.role === "admin") {
        setAuth(data.token, data.user);
        notify("Admin account detected. Redirected to dashboard.", "info");
        window.location.href = "/pages/admin-dashboard.html";
        return;
      }

      setAuth(data.token, data.user);
      notify("Login successful", "success");
      window.location.href = isAdmin ? "/pages/admin-dashboard.html" : "/pages/product-listing.html";
    } catch (error) {
      notify(error.message, "error");
    }
  });
}

async function loadCheckoutSummary() {
  const box = document.getElementById("checkoutSummary");
  if (!box) return;

  if (!getToken()) {
    box.innerHTML = '<p class="text-danger">Please login before checkout.</p>';
    return;
  }

  if (isAdminUser()) {
    box.innerHTML = '<p class="text-warning">Admin accounts cannot checkout. Manage products and orders from dashboard.</p>';
    return;
  }

  try {
    const items = await apiRequest("/cart");
    if (!items.length) {
      box.innerHTML = '<p class="text-muted">Your cart is empty.</p>';
      return;
    }

    let total = 0;
    const rows = items
      .map((item) => {
        const sub = item.quantity * item.product_id.price;
        total += sub;
        return `<li class="list-group-item d-flex justify-content-between"><span>${item.product_id.name} x ${item.quantity}</span><strong>Rs. ${sub}</strong></li>`;
      })
      .join("");

    box.innerHTML = `
      <ul class="list-group mb-3">${rows}</ul>
      <h5>Total: Rs. ${total}</h5>
      <div class="mb-2 mt-3">
        <label class="form-label">Delivery Address</label>
        <textarea id="deliveryAddress" class="form-control" rows="2" placeholder="Enter your hostel/room/full address" required></textarea>
      </div>
      <small class="text-muted d-block mb-2">Campus essentials are delivered in 10-15 minutes (demo).</small>
      <button class="btn btn-success mt-2" id="placeOrderBtn">Place Order</button>
    `;

    document.getElementById("placeOrderBtn").addEventListener("click", placeOrder);
  } catch (error) {
    box.innerHTML = `<p class="text-danger">${error.message}</p>`;
  }
}

async function placeOrder() {
  try {
    const deliveryAddress = (document.getElementById("deliveryAddress")?.value || "").trim();
    if (!deliveryAddress) {
      notify("Please enter delivery address.", "warning");
      return;
    }

    // Checkout API creates an order and clears user's cart.
    const data = await apiRequest("/orders/checkout", {
      method: "POST",
      body: JSON.stringify({ delivery_address: deliveryAddress }),
    });
    localStorage.setItem("lastOrder", JSON.stringify(data.order));
    notify("Delivery partner assigned. Reaching in 10-15 minutes.", "success");
    window.location.href = "/pages/order-confirmation.html";
  } catch (error) {
    notify(error.message, "error");
  }
}

function showOrderConfirmation() {
  const box = document.getElementById("orderConfirmation");
  if (!box) return;

  const order = JSON.parse(localStorage.getItem("lastOrder") || "null");
  if (!order) {
    box.innerHTML = '<p class="text-muted">No recent order found.</p>';
    return;
  }

  box.innerHTML = `
    <div class="alert alert-success">Order placed successfully!</div>
    <div class="alert alert-info">Delivery person will reach your address in around 10-15 minutes.</div>
    <p><strong>Order ID:</strong> ${order._id}</p>
    <p><strong>Date:</strong> ${new Date(order.order_date).toLocaleString()}</p>
    <p><strong>Delivery Address:</strong> ${order.delivery_address || "Not provided"}</p>
    <p><strong>ETA:</strong> ${order.eta_minutes || 15} minutes</p>
    <p><strong>Total:</strong> Rs. ${order.total_price}</p>
    <a href="/pages/product-listing.html" class="btn btn-primary mt-2">Continue Shopping</a>
  `;
}

function ensureAdmin() {
  const role = currentRole();
  if (!role || role !== "admin") {
    notify("Admin access required", "warning");
    window.location.href = "/pages/login.html";
    return false;
  }
  return true;
}

async function loadAdminDashboard() {
  const productTable = document.getElementById("adminProducts");
  const ordersBox = document.getElementById("adminOrders");
  if (!productTable || !ordersBox) return;
  if (!ensureAdmin()) return;

  try {
    const products = await apiRequest("/products");
    const orders = await apiRequest("/orders/all");

    const totalProductsEl = document.getElementById("statTotalProducts");
    const totalOrdersEl = document.getElementById("statTotalOrders");
    const lowStockEl = document.getElementById("statLowStock");
    const revenueEl = document.getElementById("statRevenue");
    const avgOrderEl = document.getElementById("statAvgOrder");
    const outOfStockEl = document.getElementById("statOutOfStock");
    const lowStockBody = document.getElementById("lowStockBody");

    const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_price || 0), 0);
    const avgOrder = orders.length ? (totalRevenue / orders.length).toFixed(2) : "0.00";
    const lowStock = products.filter((p) => Number(p.stock) > 0 && Number(p.stock) <= 10);
    const outOfStock = products.filter((p) => Number(p.stock) === 0);

    if (totalProductsEl) totalProductsEl.textContent = products.length;
    if (totalOrdersEl) totalOrdersEl.textContent = orders.length;
    if (lowStockEl) lowStockEl.textContent = lowStock.length;
    if (outOfStockEl) outOfStockEl.textContent = outOfStock.length;
    if (revenueEl) revenueEl.textContent = `Rs. ${totalRevenue.toFixed(2)}`;
    if (avgOrderEl) avgOrderEl.textContent = `Rs. ${avgOrder}`;

    productTable.innerHTML = products
      .map(
        (p, i) => `
      <tr>
        <td>${i + 1}</td>
        <td><img src="${resolveProductImage(p)}" alt="${p.name}" class="admin-thumb" /></td>
        <td>${p.name}</td>
        <td>${p.category}</td>
        <td>Rs. ${p.price}</td>
        <td>
          <span class="badge ${Number(p.stock) === 0 ? "text-bg-danger" : Number(p.stock) <= 10 ? "text-bg-warning" : "text-bg-success"}">
            ${p.stock}
          </span>
        </td>
        <td>
          <div class="admin-actions">
            <a class="btn btn-sm btn-warning" href="/pages/edit-product.html?id=${p._id}">Edit</a>
            <button class="btn btn-sm btn-danger" onclick="deleteProduct('${p._id}')">Delete</button>
          </div>
        </td>
      </tr>
    `
      )
      .join("");

    if (lowStockBody) {
      lowStockBody.innerHTML = lowStock.length
        ? lowStock
            .map(
              (p) => `
          <tr>
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td>${p.stock}</td>
            <td><a class="btn btn-sm btn-outline-warning" href="/pages/edit-product.html?id=${p._id}">Restock</a></td>
          </tr>
        `
            )
            .join("")
        : '<tr><td colspan="4" class="text-center text-muted">No low stock items.</td></tr>';
    }

    ordersBox.innerHTML = orders.length
      ? orders
          .map(
            (o) => `
        <li class="list-group-item admin-order-item">
          <div class="admin-order-row">
            <div>
              <strong>${o.user_id?.name || "User"}</strong>
              <div class="text-muted small">${o.user_id?.email || "N/A"}</div>
            </div>
            <div class="admin-order-total">Rs. ${o.total_price}</div>
          </div>
          <div class="admin-order-meta mt-3">
            <span>Items: ${o.products.length}</span>
            <span>Address: ${o.delivery_address || "Not provided"}</span>
            <span>ETA: ${o.eta_minutes || 15} min</span>
            <small>${new Date(o.order_date).toLocaleString()}</small>
          </div>
        </li>
      `
          )
          .join("")
      : '<li class="list-group-item">No orders yet.</li>';
  } catch (error) {
    productTable.innerHTML = `<tr><td colspan="7" class="text-danger">${error.message}</td></tr>`;
    ordersBox.innerHTML = `<li class="list-group-item text-danger">${error.message}</li>`;
  }
}

async function deleteProduct(id) {
  if (!confirm("Delete this product?")) return;
  try {
    await apiRequest(`/products/${id}`, { method: "DELETE" });
    loadAdminDashboard();
    notify("Product deleted", "success");
  } catch (error) {
    notify(error.message, "error");
  }
}

function setupAddProductForm() {
  const form = document.getElementById("addProductForm");
  if (!form) return;
  if (!ensureAdmin()) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.value.trim(),
      category: form.category.value.trim(),
      price: Number(form.price.value),
      description: form.description.value.trim(),
      stock: Number(form.stock.value),
    };

    try {
      await apiRequest("/products", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      notify("Product added successfully", "success");
      window.location.href = "/pages/admin-dashboard.html";
    } catch (error) {
      notify(error.message, "error");
    }
  });
}

function setupProductImagePreview() {
  const imageInput = document.getElementById("categoryInput");
  const preview = document.getElementById("productImagePreview");
  if (!imageInput || !preview) return;

  const updatePreview = () => {
    preview.src = resolveProductImage({ category: imageInput.value.trim() });
  };

  imageInput.addEventListener("input", updatePreview);
  updatePreview();
}

async function setupEditProductForm() {
  const form = document.getElementById("editProductForm");
  if (!form) return;
  if (!ensureAdmin()) return;

  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    notify("Product ID is missing", "error");
    return;
  }

  try {
    const p = await apiRequest(`/products/${id}`);
    form.name.value = p.name;
    form.category.value = p.category;
    form.price.value = p.price;
    form.description.value = p.description;
    form.stock.value = p.stock;
    setupProductImagePreview();

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        name: form.name.value.trim(),
        category: form.category.value.trim(),
        price: Number(form.price.value),
        description: form.description.value.trim(),
        stock: Number(form.stock.value),
      };

      try {
        await apiRequest(`/products/${id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        notify("Product updated successfully", "success");
        window.location.href = "/pages/admin-dashboard.html";
      } catch (error) {
        notify(error.message, "error");
      }
    });
  } catch (error) {
    notify(error.message, "error");
  }
}

window.addToCart = addToCart;
window.updateCartQty = updateCartQty;
window.removeCartItem = removeCartItem;
window.deleteProduct = deleteProduct;

document.addEventListener("DOMContentLoaded", () => {
  navbarSetup();
  setupSearchAndCategory();
  setupRegisterForm();
  setupLoginForm();
  setupAddProductForm();
  setupProductImagePreview();
  setupEditProductForm();

  const urlParams = new URLSearchParams(window.location.search);
  const categoryParam = urlParams.get('category');
  
  if (categoryParam) {
    const categorySelect = document.getElementById("categorySelect");
    if (categorySelect) {
      categorySelect.value = categoryParam;
    }
    loadProducts("productsGrid", `category=${encodeURIComponent(categoryParam)}`);
  } else {
    loadProducts("productsGrid");
  }
  loadProductDetails();
  loadCart();
  loadCheckoutSummary();
  showOrderConfirmation();
  loadAdminDashboard();
});

