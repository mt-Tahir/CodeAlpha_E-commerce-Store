// =========================================
// SHOPNEST — PRODUCT DETAILS
// =========================================

let currentProduct = null;

let selectedQuantity = 1;

// =========================================
// DIRECT PRODUCT IMAGES
// =========================================

const productImages = {
  "bluetooth-speaker.jpg":
    "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1",

  "laptop-stand.jpg":
    "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf",

  "sports-shirt.jpg":
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",

  "keyboard.jpg":
    "https://images.unsplash.com/photo-1587829741301-dc798b83add3",

  "backpack.jpg": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62",

  "running-shoes.jpg":
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff",

  "smartwatch.jpg":
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30",

  "headphones.jpg":
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
};

// =========================================
// URL
// =========================================

const urlParams = new URLSearchParams(window.location.search);

const productId = urlParams.get("id");

// =========================================
// DOM
// =========================================

const productDetails = document.getElementById("productDetails");

const cartCount = document.getElementById("cartCount");

// =========================================
// LOAD PRODUCT
// =========================================

async function loadProduct() {
  if (!productDetails) {
    return;
  }

  if (!productId) {
    showProductError("Product ID is missing.");

    return;
  }

  try {
    productDetails.innerHTML = `

            <div class="product-details-loading">

                <div class="loading-spinner"></div>

                <p>
                    Loading product...
                </p>

            </div>

        `;

    const response = await fetch("/api/products");

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error("Unable to load products.");
    }

    const products = Array.isArray(data.products) ? data.products : [];

    currentProduct = products.find(
      (product) => Number(product.id) === Number(productId),
    );

    if (!currentProduct) {
      showProductError("This product was not found.");

      return;
    }

    selectedQuantity = 1;

    renderProduct(currentProduct);

    updateCartCount();
  } catch (error) {
    console.error("Product loading error:", error);

    showProductError("Unable to load this product.");
  }
}

// =========================================
// RENDER PRODUCT
// =========================================

function renderProduct(product) {
  const name = escapeHTML(product.name || "Product");

  const description = escapeHTML(
    product.description || "No description available.",
  );

  const category = escapeHTML(product.category || "General");

  const price = Number(product.price || 0).toLocaleString();

  const stock = Number(product.stock || 0);

  const imageUrl = productImages[product.image] || "";

  const imageHTML = imageUrl
    ? `

                <img
                    src="${imageUrl}"
                    alt="${name}"
                    class="product-detail-real-image"
                    onerror="
                        this.style.display='none';
                        document
                            .getElementById('productImageFallback')
                            .classList.add('visible');
                    "
                >

                <div
                    id="productImageFallback"
                    class="product-detail-fallback"
                >
                    🛍️
                </div>

            `
    : `

                <div
                    id="productImageFallback"
                    class="
                        product-detail-fallback
                        visible
                    "
                >
                    🛍️
                </div>

            `;

  const stockAvailable = stock > 0;

  productDetails.innerHTML = `

        <!-- =================================
             PRODUCT IMAGE
        ================================== -->

        <div class="product-gallery">

            <div class="product-main-image">

                ${imageHTML}


                <span
                    class="detail-category-badge"
                >
                    ${category}
                </span>

            </div>

        </div>


        <!-- =================================
             PRODUCT INFORMATION
        ================================== -->

        <div class="product-detail-content">


            <div class="detail-category">
                ${category}
            </div>


            <h1>
                ${name}
            </h1>


            <div class="detail-rating">

                <span class="stars">
                    ★★★★★
                </span>

                <span>
                    4.8
                </span>

                <span class="rating-separator">
                    •
                </span>

                <span>
                    Customer favorite
                </span>

            </div>


            <div class="detail-price">
                Rs. ${price}
            </div>


            <div
                class="
                    detail-stock
                    ${stockAvailable ? "available" : "unavailable"}
                "
            >

                <span class="stock-dot"></span>

                ${
                  stockAvailable
                    ? `${stock} items available`
                    : "Currently out of stock"
                }

            </div>


            <div class="detail-divider"></div>


            <p class="detail-description">
                ${description}
            </p>


            ${
              stockAvailable
                ? `

                        <!-- Quantity -->

                        <div class="quantity-section">

                            <span>
                                Quantity
                            </span>


                            <div class="quantity-control">

                                <button
                                    type="button"
                                    onclick="changeQuantity(-1)"
                                >
                                    −
                                </button>


                                <span
                                    id="quantityValue"
                                >
                                    1
                                </span>


                                <button
                                    type="button"
                                    onclick="changeQuantity(1)"
                                >
                                    +
                                </button>

                            </div>

                        </div>


                        <!-- Actions -->

                        <div class="detail-actions">

                            <button
                                type="button"
                                class="detail-add-cart"
                                onclick="addProductToCart()"
                            >

                                🛒

                                Add to Cart

                            </button>


                            <button
                                type="button"
                                class="detail-buy-now"
                                onclick="buyNow()"
                            >

                                Buy Now

                                →

                            </button>

                        </div>

                    `
                : `

                        <button
                            type="button"
                            class="detail-out-stock"
                            disabled
                        >
                            Out of Stock
                        </button>

                    `
            }


            <!-- Benefits -->

            <div class="detail-benefits">

                <div>

                    <span>
                        ✓
                    </span>

                    <div>

                        <strong>
                            Secure payment
                        </strong>

                        <small>
                            Protected checkout
                        </small>

                    </div>

                </div>


                <div>

                    <span>
                        📦
                    </span>

                    <div>

                        <strong>
                            Easy ordering
                        </strong>

                        <small>
                            Simple checkout process
                        </small>

                    </div>

                </div>


                <div>

                    <span>
                        ⚡
                    </span>

                    <div>

                        <strong>
                            Fast experience
                        </strong>

                        <small>
                            Quick and simple shopping
                        </small>

                    </div>

                </div>

            </div>


        </div>

    `;
}

// =========================================
// QUANTITY
// =========================================

function changeQuantity(amount) {
  if (!currentProduct) {
    return;
  }

  const stock = Number(currentProduct.stock || 0);

  selectedQuantity += Number(amount);

  if (selectedQuantity < 1) {
    selectedQuantity = 1;
  }

  if (selectedQuantity > stock) {
    selectedQuantity = stock;
  }

  const quantityValue = document.getElementById("quantityValue");

  if (quantityValue) {
    quantityValue.textContent = selectedQuantity;
  }
}

// =========================================
// ADD TO CART
// =========================================

function addProductToCart() {
  if (!currentProduct) {
    return;
  }

  const stock = Number(currentProduct.stock || 0);

  if (stock <= 0) {
    alert("This product is out of stock.");

    return;
  }

  const cart = getCart();

  const existing = cart.find(
    (item) => Number(item.id) === Number(currentProduct.id),
  );

  if (existing) {
    if (Number(existing.quantity) + selectedQuantity > stock) {
      alert(`Only ${stock} item(s) available in stock.`);

      return;
    }

    existing.quantity = Number(existing.quantity) + selectedQuantity;
  } else {
    cart.push({
      id: Number(currentProduct.id),

      name: currentProduct.name,

      price: Number(currentProduct.price || 0),

      image: currentProduct.image || "",

      quantity: selectedQuantity,
    });
  }

  saveCart(cart);

  showNotification(`${currentProduct.name} added to cart.`);
}

// =========================================
// BUY NOW
// =========================================

function buyNow() {
  addProductToCart();

  setTimeout(() => {
    window.location.href = "checkout.html";
  }, 350);
}

// =========================================
// CART
// =========================================

function getCart() {
  try {
    const stored = localStorage.getItem("shoppingCart");

    if (!stored) {
      return [];
    }

    const cart = JSON.parse(stored);

    return Array.isArray(cart) ? cart : [];
  } catch (error) {
    console.error("Cart read error:", error);

    return [];
  }
}

// =========================================
// SAVE CART
// =========================================

function saveCart(cart) {
  localStorage.setItem("shoppingCart", JSON.stringify(cart));

  updateCartCount();
}

// =========================================
// CART COUNT
// =========================================

function updateCartCount() {
  if (!cartCount) {
    return;
  }

  const cart = getCart();

  const total = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

  cartCount.textContent = total;
}

// =========================================
// NOTIFICATION
// =========================================

function showNotification(message) {
  const old = document.querySelector(".detail-notification");

  if (old) {
    old.remove();
  }

  const notification = document.createElement("div");

  notification.className = "detail-notification";

  notification.innerHTML = `

        <span>
            ✓
        </span>

        <strong>
            ${escapeHTML(message)}
        </strong>

    `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.classList.add("show");
  }, 10);

  setTimeout(() => {
    notification.classList.remove("show");

    setTimeout(() => {
      notification.remove();
    }, 250);
  }, 2200);
}

// =========================================
// ERROR
// =========================================

function showProductError(message) {
  if (!productDetails) {
    return;
  }

  productDetails.innerHTML = `

        <div class="product-error">

            <div>
                ⚠️
            </div>

            <h2>
                Something went wrong
            </h2>

            <p>
                ${escapeHTML(message)}
            </p>

            <a
                href="index.html#products"
                class="hero-button"
            >
                Back to Products
            </a>

        </div>

    `;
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
  loadProduct();

  updateCartCount();
});
