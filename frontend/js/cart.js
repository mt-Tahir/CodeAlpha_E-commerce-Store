// =========================================
// SHOPNEST CART
// =========================================

let cart = [];


// =========================================
// DOM
// =========================================

const cartContent =
    document.getElementById(
        "cartContent"
    );

const cartCount =
    document.getElementById(
        "cartCount"
    );


// =========================================
// Get Cart
// =========================================

function getCart() {

    try {

        const stored =
            localStorage.getItem(
                "shoppingCart"
            );

        if (!stored) {
            return [];
        }

        const parsed =
            JSON.parse(stored);

        return Array.isArray(parsed)
            ? parsed
            : [];

    } catch (error) {

        console.error(
            "Cart read error:",
            error
        );

        return [];
    }
}


// =========================================
// Save Cart
// =========================================

function saveCart() {

    localStorage.setItem(
        "shoppingCart",
        JSON.stringify(cart)
    );

    updateCartCount();
}


// =========================================
// Render Cart
// =========================================

function renderCart() {

    if (!cartContent) {
        return;
    }


    if (cart.length === 0) {

        cartContent.innerHTML = `

            <div class="cart-empty">

                <div class="cart-empty-icon">
                    🛒
                </div>

                <h2>
                    Your cart is empty
                </h2>

                <p>
                    Looks like you haven't added
                    anything to your cart yet.
                </p>

                <a
                    href="index.html#products"
                    class="hero-primary"
                >
                    Start Shopping
                    →
                </a>

            </div>

        `;

        return;
    }


    cartContent.innerHTML = `

        <!-- =================================
             CART ITEMS
        ================================== -->

        <section class="cart-items-card">

            <div class="cart-items-header">

                <div>

                    <h2>
                        Your Items
                    </h2>

                    <span>
                        ${cart.length}
                        ${
                            cart.length === 1
                                ? "item"
                                : "items"
                        }
                    </span>

                </div>


                <button
                    type="button"
                    class="clear-cart-button"
                    onclick="clearCart()"
                >
                    Clear Cart
                </button>

            </div>


            <div class="cart-items-list">

                ${cart
                    .map(
                        item =>
                            createCartItem(
                                item
                            )
                    )
                    .join("")}

            </div>

        </section>


        <!-- =================================
             ORDER SUMMARY
        ================================== -->

        <aside class="cart-summary-card">

            <span class="summary-kicker">
                ORDER SUMMARY
            </span>

            <h2>
                Checkout
            </h2>


            <div class="cart-summary-rows">

                <div class="summary-row">

                    <span>
                        Subtotal
                    </span>

                    <strong>
                        Rs.
                        ${formatPrice(
                            calculateSubtotal()
                        )}
                    </strong>

                </div>


                <div class="summary-row">

                    <span>
                        Shipping
                    </span>

                    <strong>
                        ${
                            calculateShipping() === 0
                                ? "FREE"
                                : "Rs. " +
                                  formatPrice(
                                      calculateShipping()
                                  )
                        }
                    </strong>

                </div>


                <div class="summary-row">

                    <span>
                        Tax
                    </span>

                    <strong>
                        Rs.
                        ${formatPrice(
                            calculateTax()
                        )}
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
                    ${formatPrice(
                        calculateTotal()
                    )}
                </strong>

            </div>


            <button
                type="button"
                class="checkout-button"
                onclick="proceedToCheckout()"
            >

                Proceed to Checkout

                <span>
                    →
                </span>

            </button>


            <div class="secure-checkout">

                <span>
                    🔒
                </span>

                <div>

                    <strong>
                        Secure Checkout
                    </strong>

                    <small>
                        Your cart information is
                        stored securely.
                    </small>

                </div>

            </div>

        </aside>

    `;
}


// =========================================
// Create Cart Item
// =========================================

function createCartItem(item) {

    const imagePath =
        item.image
            ? `images/products/${encodeURIComponent(
                item.image
            )}`
            : "";


    const imageHTML =
        imagePath
            ? `

                <img
                    src="${imagePath}"
                    alt="${escapeHTML(
                        item.name
                    )}"
                    onerror="
                        this.style.display='none';
                        this.nextElementSibling.classList.add('visible');
                    "
                >

                <span
                    class="cart-image-fallback"
                >
                    🛍️
                </span>

            `
            : `

                <span
                    class="
                        cart-image-fallback
                        visible
                    "
                >
                    🛍️
                </span>

            `;


    const itemTotal =
        Number(item.price || 0) *
        Number(item.quantity || 0);


    return `

        <article
            class="cart-item"
        >


            <!-- Image -->

            <div
                class="cart-item-image"
                onclick="
                    viewProduct(${item.id});
                "
            >

                ${imageHTML}

            </div>


            <!-- Information -->

            <div class="cart-item-info">

                <span>
                    SHOPNEST PRODUCT
                </span>

                <h3>
                    ${escapeHTML(
                        item.name
                    )}
                </h3>

                <strong>
                    Rs.
                    ${formatPrice(
                        item.price
                    )}
                </strong>

            </div>


            <!-- Quantity -->

            <div class="cart-quantity">

                <button
                    type="button"
                    onclick="
                        changeQuantity(
                            ${item.id},
                            -1
                        )
                    "
                    aria-label="Decrease quantity"
                >
                    −
                </button>


                <span>
                    ${item.quantity}
                </span>


                <button
                    type="button"
                    onclick="
                        changeQuantity(
                            ${item.id},
                            1
                        )
                    "
                    aria-label="Increase quantity"
                >
                    +
                </button>

            </div>


            <!-- Total -->

            <div class="cart-item-total">

                <strong>
                    Rs.
                    ${formatPrice(
                        itemTotal
                    )}
                </strong>

                <button
                    type="button"
                    onclick="
                        removeItem(
                            ${item.id}
                        )
                    "
                >
                    Remove
                </button>

            </div>


        </article>

    `;
}


// =========================================
// Quantity
// =========================================

function changeQuantity(
    productId,
    change
) {

    const item =
        cart.find(
            product =>
                Number(product.id) ===
                Number(productId)
        );


    if (!item) {
        return;
    }


    item.quantity =
        Number(item.quantity || 0) +
        Number(change);


    if (item.quantity <= 0) {

        cart =
            cart.filter(
                product =>
                    Number(product.id) !==
                    Number(productId)
            );

    }


    saveCart();

    renderCart();
}


// =========================================
// Remove Item
// =========================================

function removeItem(productId) {

    cart =
        cart.filter(
            item =>
                Number(item.id) !==
                Number(productId)
        );


    saveCart();

    renderCart();
}


// =========================================
// Clear Cart
// =========================================

function clearCart() {

    if (cart.length === 0) {
        return;
    }


    const confirmed =
        confirm(
            "Are you sure you want to clear your cart?"
        );


    if (!confirmed) {
        return;
    }


    cart = [];

    saveCart();

    renderCart();
}


// =========================================
// Calculations
// =========================================

function calculateSubtotal() {

    return cart.reduce(
        (
            total,
            item
        ) =>
            total +
            Number(item.price || 0) *
            Number(item.quantity || 0),
        0
    );
}


function calculateShipping() {

    const subtotal =
        calculateSubtotal();


    if (subtotal === 0) {
        return 0;
    }


    return subtotal >= 5000
        ? 0
        : 250;
}


function calculateTax() {

    return Math.round(
        calculateSubtotal() *
        0.02
    );
}


function calculateTotal() {

    return (
        calculateSubtotal() +
        calculateShipping() +
        calculateTax()
    );
}


// =========================================
// Checkout
// =========================================

function proceedToCheckout() {

    if (cart.length === 0) {

        alert(
            "Your cart is empty."
        );

        return;
    }


    window.location.href =
        "checkout.html";
}


// =========================================
// Product
// =========================================

function viewProduct(productId) {

    window.location.href =
        `product.html?id=${encodeURIComponent(
            productId
        )}`;
}


// =========================================
// Cart Count
// =========================================

function updateCartCount() {

    if (!cartCount) {
        return;
    }


    const total =
        cart.reduce(
            (
                sum,
                item
            ) =>
                sum +
                Number(
                    item.quantity || 0
                ),
            0
        );


    cartCount.textContent =
        total;
}


// =========================================
// Format Price
// =========================================

function formatPrice(
    value
) {

    return Number(
        value || 0
    ).toLocaleString();
}


// =========================================
// Security
// =========================================

function escapeHTML(value) {

    return String(
        value ?? ""
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );
}


// =========================================
// Start
// =========================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        cart =
            getCart();

        updateCartCount();

        renderCart();

    }
);