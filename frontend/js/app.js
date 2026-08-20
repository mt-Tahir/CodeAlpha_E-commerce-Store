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

let allProducts = [];

let selectedCategory = "All";
// ===============================
// DOM Elements
// ===============================

const productsContainer = document.getElementById("productsContainer");

const searchInput = document.getElementById("searchInput");

const filterButtons = document.querySelectorAll(".filter-button");

const cartCount = document.getElementById("cartCount");

// ===============================
// Load Products
// ===============================

async function loadProducts() {
  if (!productsContainer) {
    console.error("productsContainer not found.");

    return;
  }

  try {
    productsContainer.innerHTML = `
            <div class="loading-pro">

                <div class="loading-spinner"></div>

                <span>
                    Loading products...
                </span>

            </div>
        `;

    const response = await fetch("/api/products");

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error("Failed to load products.");
    }

    allProducts = Array.isArray(data.products) ? data.products : [];

    displayProducts(allProducts);
  } catch (error) {
    console.error("Product loading error:", error);

    productsContainer.innerHTML = `

            <div class="no-products">

                <div class="no-products-icon">
                    ⚠️
                </div>

                <h3>
                    Unable to load products
                </h3>

                <p>
                    Please check the server
                    and try again.
                </p>

            </div>

        `;
  }
}

// ===============================
// Display Products
// ===============================

function displayProducts(products) {
  if (!productsContainer) {
    return;
  }

  if (!Array.isArray(products) || products.length === 0) {
    productsContainer.innerHTML = `

            <div class="no-products">

                <div class="no-products-icon">
                    🔎
                </div>

                <h3>
                    No products found
                </h3>

                <p>
                    Try another search or category.
                </p>

            </div>

        `;

    updateProductCount(0);

    return;
  }

  updateProductCount(products.length);

  productsContainer.innerHTML = products
    .map((product) => createProductCard(product))
    .join("");
}

// ===============================
// Create Product Card
// ===============================

function createProductCard(product) {
  const productId = Number(product.id);

  const productName = escapeHTML(product.name || "Unnamed Product");

  const description = escapeHTML(
    product.description || "No description available.",
  );

  const category = escapeHTML(product.category || "General");

  const price = Number(product.price || 0).toLocaleString();

  const stock = Number(product.stock || 0);

  const stockClass = stock <= 5 ? "stock-low" : "stock-good";

  const stockText =
    stock <= 0
      ? "Out of stock"
      : stock <= 5
        ? `Only ${stock} left`
        : `${stock} in stock`;

  const imageUrl = productImages[product.image] || "";

  const imageHTML = imageUrl
    ? `
            <img
                src="${imageUrl}"
                alt="${productName}"
                loading="lazy"
                class="product-real-image"
                onerror="
                    this.style.display='none';
                    this.nextElementSibling.classList.add('visible');
                "
            >

            <span
                class="product-image-fallback"
            >
                🛍️
            </span>
        `
    : `
            <span
                class="product-image-fallback visible"
            >
                🛍️
            </span>
        `;

  return `

        <article
            class="product-card"
            data-product-id="${productId}"
        >


            <!-- =================================
                 Product Image
            ================================== -->

            <div
                class="product-image"
                onclick="viewProduct(${productId})"
                role="button"
                tabindex="0"
                aria-label="View ${productName}"
                onkeydown="
                    if(event.key === 'Enter' || event.key === ' ') {
                        viewProduct(${productId});
                    }
                "
            >

                ${imageHTML}


                <!-- Category -->

                <span
                    class="product-badge"
                >
                    ${category}
                </span>


                <!-- Quick View -->

                <button
                    type="button"
                    class="quick-view"
                    onclick="
                        event.stopPropagation();
                        viewProduct(${productId});
                    "
                >
                    View
                </button>

            </div>


            <!-- =================================
                 Product Information
            ================================== -->

            <div class="product-info">


                <!-- Meta -->

                <div
                    class="product-meta"
                >

                    <span
                        class="product-category"
                    >
                        ${category}
                    </span>


                    <span
                        class="product-rating"
                    >
                        ★ 4.8
                    </span>

                </div>


                <!-- Name -->

                <h3
                    class="product-name"
                >
                    ${productName}
                </h3>


                <!-- Description -->

                <p
                    class="product-description"
                >
                    ${description}
                </p>


                <!-- Price -->

                <div
                    class="product-price-row"
                >

                    <span
                        class="product-price"
                    >
                        Rs. ${price}
                    </span>

                </div>


                <!-- Stock -->

                <div
                    class="product-stock ${stockClass}"
                >

                    <span
                        class="stock-dot"
                    ></span>

                    ${stockText}

                </div>


                <!-- Actions -->

                <div
                    class="product-actions"
                >


                    <button
                        type="button"
                        class="details-button"
                        onclick="
                            viewProduct(${productId});
                        "
                    >
                        View Details
                    </button>


                    <button
                        type="button"
                        class="add-cart-button"
                        onclick="
                            addToCart(${productId});
                        "
                        ${stock <= 0 ? "disabled" : ""}
                    >

                        <span>
                            🛒
                        </span>

                        ${stock <= 0 ? "Out of Stock" : "Add to Cart"}

                    </button>


                </div>


            </div>


        </article>

    `;
}

// ===============================
// Update Product Count
// ===============================

function updateProductCount(count) {
  const countElement = document.querySelector(".product-count-label");

  if (!countElement) {
    return;
  }

  countElement.innerHTML = `

        <span>
            ${count}
        </span>

        ${count === 1 ? "product" : "products"}

        available

    `;
}

// ===============================
// View Product Details
// ===============================

function viewProduct(productId) {
  if (!productId) {
    return;
  }

  window.location.href = `product.html?id=${encodeURIComponent(productId)}`;
}

// ===============================
// Category Filter
// ===============================

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));

    button.classList.add("active");

    selectedCategory = button.dataset.category || "All";

    applyFilters();
  });
});

// ===============================
// Category Cards
// ===============================

const categoryCards = document.querySelectorAll("[data-category-jump]");

categoryCards.forEach((card) => {
  card.addEventListener("click", () => {
    const category = card.dataset.categoryJump;

    if (!category) {
      return;
    }

    selectedCategory = category;

    filterButtons.forEach((button) => {
      button.classList.toggle("active", button.dataset.category === category);
    });

    applyFilters();

    const productsSection = document.getElementById("products");

    if (productsSection) {
      productsSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  });
});

// ===============================
// Search
// ===============================

if (searchInput) {
  searchInput.addEventListener("input", applyFilters);
}

// ===============================
// Search Shortcut
// Ctrl + K
// ===============================

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();

    if (searchInput) {
      searchInput.focus();

      searchInput.select();
    }
  }
});

// ===============================
// Apply Filters
// ===============================

function applyFilters() {
  if (!searchInput) {
    return;
  }

  const searchTerm = searchInput.value.trim().toLowerCase();

  const filtered = allProducts.filter((product) => {
    const productCategory = String(product.category || "");

    const productName = String(product.name || "").toLowerCase();

    const productDescription = String(product.description || "").toLowerCase();

    const categoryMatch =
      selectedCategory === "All" || productCategory === selectedCategory;

    const searchMatch =
      productName.includes(searchTerm) ||
      productDescription.includes(searchTerm) ||
      productCategory.toLowerCase().includes(searchTerm);

    return categoryMatch && searchMatch;
  });

  displayProducts(filtered);
}

// ===============================
// Shopping Cart
// ===============================

function getCart() {
  try {
    const storedCart = localStorage.getItem("shoppingCart");

    if (!storedCart) {
      return [];
    }

    const cart = JSON.parse(storedCart);

    return Array.isArray(cart) ? cart : [];
  } catch (error) {
    console.error("Cart read error:", error);

    return [];
  }
}

// ===============================
// Save Cart
// ===============================

function saveCart(cart) {
  try {
    localStorage.setItem("shoppingCart", JSON.stringify(cart));

    updateCartCount();
  } catch (error) {
    console.error("Cart save error:", error);
  }
}

// ===============================
// Add To Cart
// ===============================

function addToCart(productId) {
  const product = allProducts.find(
    (item) => Number(item.id) === Number(productId),
  );

  if (!product) {
    console.error("Product not found:", productId);

    return;
  }

  const stock = Number(product.stock || 0);

  if (stock <= 0) {
    alert("This product is currently out of stock.");

    return;
  }

  const cart = getCart();

  const existing = cart.find((item) => Number(item.id) === Number(productId));

  if (existing) {
    if (existing.quantity >= stock) {
      alert(`Only ${stock} item(s) available in stock.`);

      return;
    }

    existing.quantity += 1;
  } else {
    cart.push({
      id: Number(product.id),

      name: product.name,

      price: Number(product.price),

      image: product.image || "",

      quantity: 1,
    });
  }

  saveCart(cart);

  showCartNotification(`${product.name} added to cart!`);
}

// ===============================
// Cart Count
// ===============================

function updateCartCount() {
  if (!cartCount) {
    return;
  }

  const cart = getCart();

  const total = cart.reduce((sum, item) => {
    const quantity = Number(item.quantity || 0);

    return sum + quantity;
  }, 0);

  cartCount.textContent = total;

  cartCount.setAttribute("aria-label", `${total} items in cart`);
}

// ===============================
// Cart Notification
// ===============================

function showCartNotification(message) {
  const existing = document.querySelector(".cart-notification");

  if (existing) {
    existing.remove();
  }

  const notification = document.createElement("div");

  notification.className = "cart-notification";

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

// ===============================
// Security Helper
// ===============================

function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ===============================
// Start Application
// ===============================

document.addEventListener("DOMContentLoaded", () => {
  loadProducts();

  updateCartCount();
});
