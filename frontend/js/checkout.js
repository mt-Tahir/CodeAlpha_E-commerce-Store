// =========================================
// SHOPNEST CHECKOUT
// =========================================

let cart = [];

// =========================================
// DOM
// =========================================

const checkoutForm = document.getElementById("checkoutForm");

const checkoutSummary = document.getElementById("checkoutSummary");

const checkoutError = document.getElementById("checkoutError");

const cartCount = document.getElementById("cartCount");

// =========================================
// GET CART
// =========================================

function getCart() {
  try {
    return JSON.parse(localStorage.getItem("shoppingCart")) || [];
  } catch (error) {
    console.error("Cart error:", error);

    return [];
  }
}

// =========================================
// UPDATE CART COUNT
// =========================================

function updateCartCount() {
  if (!cartCount) {
    return;
  }

  const total = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

  cartCount.textContent = total;
}

// =========================================
// CALCULATE SUBTOTAL
// =========================================

function calculateSubtotal() {
  return cart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );
}

// =========================================
// CALCULATE SHIPPING
// =========================================

function calculateShipping() {
  const subtotal = calculateSubtotal();

  return subtotal >= 5000 ? 0 : 250;
}

// =========================================
// CALCULATE TOTAL
// =========================================

function calculateTotal() {
  return calculateSubtotal() + calculateShipping();
}

// =========================================
// RENDER ORDER SUMMARY
// =========================================

function renderSummary() {
  if (!checkoutSummary) {
    return;
  }

  // Empty cart

  if (cart.length === 0) {
    checkoutSummary.innerHTML = `

            <div class="checkout-empty">

                <div>
                    🛒
                </div>

                <h2>
                    Your cart is empty
                </h2>

                <p>
                    Add products before
                    proceeding to checkout.
                </p>

                <a
                    href="index.html#products"
                    class="hero-button"
                >
                    Start Shopping
                </a>

            </div>

        `;

    return;
  }

  const subtotal = calculateSubtotal();

  const shipping = calculateShipping();

  const total = calculateTotal();

  checkoutSummary.innerHTML = `

        <div class="checkout-summary-heading">

            <span class="section-kicker">
                YOUR ORDER
            </span>

            <h2>
                Order Summary
            </h2>

        </div>


        <div class="checkout-products">

            ${cart
              .map((item) => {
                const itemTotal =
                  Number(item.price || 0) * Number(item.quantity || 0);

                return `

                                <div class="checkout-product">

                                    <div>

                                        <strong>
                                            ${escapeHTML(item.name)}
                                        </strong>

                                        <span>
                                            Qty:
                                            ${Number(item.quantity || 0)}
                                        </span>

                                    </div>

                                    <strong>
                                        Rs.
                                        ${itemTotal.toLocaleString()}
                                    </strong>

                                </div>

                            `;
              })
              .join("")}

        </div>


        <div class="checkout-summary-lines">

            <div class="summary-row">

                <span>
                    Subtotal
                </span>

                <strong>
                    Rs.
                    ${subtotal.toLocaleString()}
                </strong>

            </div>


            <div class="summary-row">

                <span>
                    Shipping
                </span>

                <strong>

                    ${
                      shipping === 0
                        ? "FREE"
                        : `Rs.
                               ${shipping.toLocaleString()}`
                    }

                </strong>

            </div>

        </div>


        <div class="cart-summary-divider"></div>


        <div class="cart-total">

            <span>
                Total
            </span>

            <strong>
                Rs.
                ${total.toLocaleString()}
            </strong>

        </div>


        <div class="checkout-trust">

            <span>
                ✓
            </span>

            <p>
                Free shipping on orders
                over Rs. 5,000.
            </p>

        </div>

    `;
}

// =========================================
// SUBMIT ORDER
// =========================================

if (checkoutForm) {
  checkoutForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    clearError();

    // =================================
    // CHECK CART
    // =================================

    if (cart.length === 0) {
      showError("Your cart is empty.");

      return;
    }

    // =================================
    // GET FORM ELEMENTS
    // =================================

    const fullNameInput = document.getElementById("fullName");

    const phoneInput = document.getElementById("phone");

    const addressInput = document.getElementById("address");

    if (!fullNameInput || !phoneInput || !addressInput) {
      showError("Checkout form fields are missing.");

      console.error("Missing checkout fields:", {
        fullNameInput,
        phoneInput,
        addressInput,
      });

      return;
    }

    // =================================
    // GET VALUES
    // =================================

    const fullName = fullNameInput.value.trim();

    const phone = phoneInput.value.trim();

    const shippingAddress = addressInput.value.trim();

    // =================================
    // VALIDATION
    // =================================

    if (!fullName) {
      showError("Please enter your full name.");

      fullNameInput.focus();

      return;
    }

    if (!phone) {
      showError("Please enter your phone number.");

      phoneInput.focus();

      return;
    }

    if (!shippingAddress) {
      showError("Please enter your shipping address.");

      addressInput.focus();

      return;
    }

    // =================================
    // AUTH TOKEN
    // =================================

    const token = localStorage.getItem("authToken");

    if (!token) {
      showError("Please login before placing an order.");

      return;
    }

    // =================================
    // BUTTON
    // =================================

    const button = checkoutForm.querySelector(".place-order-button");

    if (button) {
      button.disabled = true;

      button.innerHTML = `
                    Processing Order...
                `;
    }

    // =================================
    // REQUEST BODY
    // =================================

    const requestBody = {
      items: cart,

      fullName: fullName,

      phone: phone,

      // IMPORTANT:
      // This EXACTLY matches
      // backend/routes/orderRoutes.js

      shippingAddress: shippingAddress,
    };

    console.log("Sending order:", requestBody);

    // =================================
    // SEND ORDER
    // =================================

    try {
      const response = await fetch("/api/orders", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify(requestBody),
      });

      // =================================
      // READ RESPONSE
      // =================================

      const data = await response.json();

      console.log("Order API response:", data);

      // =================================
      // API ERROR
      // =================================

      if (!response.ok) {
        throw new Error(data.error || data.message || "Unable to place order.");
      }

      if (!data.success) {
        throw new Error(
          data.error || data.message || "Order could not be created.",
        );
      }

      // =================================
      // SUCCESS
      // =================================

      console.log("Order created successfully:", data.orderId);

      // Clear cart

      localStorage.removeItem("shoppingCart");

      // Update cart count

      updateCartCount();

      // Go to success page

      window.location.href = `order-success.html?id=${encodeURIComponent(
        data.orderId,
      )}`;
    } catch (error) {
      console.error("Checkout error:", error);

      showError(error.message || "Something went wrong. Please try again.");

      if (button) {
        button.disabled = false;

        button.innerHTML = `
                        <span>🔒</span>
                        Place Order
                        <span>→</span>
                    `;
      }
    }
  });
}

// =========================================
// SHOW ERROR
// =========================================

function showError(message) {
  if (!checkoutError) {
    return;
  }

  checkoutError.textContent = message;

  checkoutError.classList.add("show");
}

// =========================================
// CLEAR ERROR
// =========================================

function clearError() {
  if (!checkoutError) {
    return;
  }

  checkoutError.textContent = "";

  checkoutError.classList.remove("show");
}

// =========================================
// ESCAPE HTML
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

document.addEventListener("DOMContentLoaded", function () {
  cart = getCart();

  updateCartCount();

  renderSummary();
});
