// =========================================
// SHOPNEST — MY ORDERS
// =========================================

// =========================================
// DOM
// =========================================

const ordersContainer = document.getElementById("ordersContainer");

const welcomeUser = document.getElementById("welcomeUser");

const logoutButton = document.getElementById("logoutButton");

const cartCount = document.getElementById("cartCount");

const totalOrders = document.getElementById("totalOrders");

const latestStatus = document.getElementById("latestStatus");

// =========================================
// AUTH HELPERS
// =========================================

function getAuthToken() {
  return localStorage.getItem("authToken");
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("currentUser") || "null");
  } catch (error) {
    console.error("Current user error:", error);

    return null;
  }
}

// =========================================
// AUTH CHECK
// =========================================

function checkAuthentication() {
  const token = getAuthToken();

  const currentUser = getCurrentUser();

  if (!token || !currentUser) {
    window.location.href = "login.html";

    return false;
  }

  if (welcomeUser) {
    welcomeUser.textContent = `Welcome back, ${currentUser.name}`;
  }

  return true;
}

// =========================================
// LOAD ORDERS
// =========================================

async function loadOrders() {
  try {
    const token = getAuthToken();

    if (!token) {
      console.error("authToken not found.");

      window.location.href = "login.html";

      return;
    }

    console.log("Loading My Orders...");

    console.log("Auth token exists:", Boolean(token));

    const response = await fetch("/api/orders/my-orders", {
      method: "GET",

      headers: {
        Authorization: `Bearer ${token}`,

        Accept: "application/json",
      },

      cache: "no-store",
    });

    console.log("My Orders HTTP status:", response.status);

    let data;

    try {
      data = await response.json();
    } catch (error) {
      throw new Error("Invalid server response.");
    }

    console.log("My Orders response:", data);

    // =====================================
    // UNAUTHORIZED
    // =====================================

    if (response.status === 401) {
      localStorage.removeItem("authToken");

      localStorage.removeItem("currentUser");

      showError("Your login session has expired. Please login again.");

      setTimeout(() => {
        window.location.href = "login.html";
      }, 1200);

      return;
    }

    // =====================================
    // OTHER ERRORS
    // =====================================

    if (!response.ok || !data.success) {
      throw new Error(data.error || data.message || "Unable to load orders.");
    }

    // =====================================
    // SUCCESS
    // =====================================

    const orders = Array.isArray(data.orders) ? data.orders : [];

    updateOrderStats(orders);

    displayOrders(orders);
  } catch (error) {
    console.error("Orders error:", error);

    showError(error.message || "Unable to load orders.");
  }
}

// =========================================
// ERROR MESSAGE
// =========================================

function showError(message) {
  if (!ordersContainer) {
    return;
  }

  ordersContainer.innerHTML = `

        <div class="orders-message error">

            <div class="orders-message-icon">
                ⚠️
            </div>

            <h2>
                Unable to Load Orders
            </h2>

            <p>
                ${escapeHTML(message)}
            </p>

            <button
                type="button"
                class="orders-retry-button"
                onclick="loadOrders()"
            >
                Try Again
            </button>

        </div>

    `;
}

// =========================================
// DISPLAY ORDERS
// =========================================

function displayOrders(orders) {
  if (!ordersContainer) {
    return;
  }

  if (orders.length === 0) {
    ordersContainer.innerHTML = `

            <div class="orders-message">

                <div class="empty-orders-icon">
                    📦
                </div>

                <h2>
                    No Orders Yet
                </h2>

                <p>
                    You haven't placed any orders yet.
                    Start shopping to see your orders here.
                </p>

                <a
                    href="index.html#products"
                    class="hero-button"
                >
                    Start Shopping →
                </a>

            </div>

        `;

    return;
  }

  ordersContainer.innerHTML = `

        <div class="orders-list">

            ${orders.map((order) => createOrderCard(order)).join("")}

        </div>

    `;
}

// =========================================
// CREATE ORDER CARD
// =========================================

function createOrderCard(order) {
  const status = String(order.status || "Pending");

  const statusClass = status.toLowerCase().replace(/\s+/g, "-");

  return `

        <article
            class="order-card professional-order-card"
        >

            <div class="order-card-header">

                <div>

                    <span class="order-label">
                        ORDER
                    </span>

                    <h2>
                        #${Number(order.id)}
                    </h2>

                    <span class="order-date">
                        ${formatDate(order.created_at)}
                    </span>

                </div>


                <span
                    class="
                        order-status
                        status-${statusClass}
                    "
                >

                    <span class="status-dot"></span>

                    ${escapeHTML(status)}

                </span>

            </div>


            <div class="order-card-body">

                <div class="order-detail">

                    <span>
                        TOTAL
                    </span>

                    <strong>
                        Rs.
                        ${Number(order.total_amount || 0).toLocaleString()}
                    </strong>

                </div>


                <div class="order-detail">

                    <span>
                        ORDER DATE
                    </span>

                    <strong>
                        ${formatDate(order.created_at)}
                    </strong>

                </div>


                <div class="order-detail address-detail">

                    <span>
                        SHIPPING ADDRESS
                    </span>

                    <strong>
                        ${escapeHTML(order.shipping_address || "Not provided")}
                    </strong>

                </div>

            </div>


            <div class="order-card-footer">

                <span>
                    ✓ Order placed successfully
                </span>

                <span>
                    ShopNest
                </span>

            </div>

        </article>

    `;
}

// =========================================
// ORDER STATS
// =========================================

function updateOrderStats(orders) {
  if (totalOrders) {
    totalOrders.textContent = orders.length;
  }

  if (latestStatus && orders.length > 0) {
    latestStatus.textContent = orders[0].status || "Pending";
  }
}

// =========================================
// LOGOUT
// =========================================

if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    localStorage.removeItem("authToken");

    localStorage.removeItem("currentUser");

    window.location.href = "login.html";
  });
}

// =========================================
// CART COUNT
// =========================================

function updateCartCount() {
  if (!cartCount) {
    return;
  }

  try {
    const cart = JSON.parse(localStorage.getItem("shoppingCart") || "[]");

    const total = cart.reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0,
    );

    cartCount.textContent = total;
  } catch (error) {
    cartCount.textContent = "0";
  }
}

// =========================================
// DATE FORMAT
// =========================================

function formatDate(value) {
  if (!value) {
    return "";
  }

  const date = new Date(String(value).replace(" ", "T") + "Z");

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString("en-PK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// =========================================
// SECURITY
// =========================================

function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// =========================================
// START
// =========================================

document.addEventListener("DOMContentLoaded", () => {
  if (!checkAuthentication()) {
    return;
  }

  updateCartCount();

  loadOrders();
});
