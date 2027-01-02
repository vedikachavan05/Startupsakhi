
/* =====================================
   STARTUPSAKHI — CART FUNCTIONALITY
   DJANGO BACKEND CONNECTED
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "/store/customer/cart/";

    const cartItemsContainer = document.getElementById("cartItems");
    const emptyCart = document.getElementById("emptyCart");
    const orderSummary = document.getElementById("orderSummary");

    const subtotalElement = document.getElementById("subtotal");
    const deliveryElement = document.getElementById("deliveryCharge");
    const discountElement = document.getElementById("discount");
    const grandTotalElement = document.getElementById("grandTotal");

    const cartItemCount = document.getElementById("cartItemCount");
    const cartCount = document.getElementById("cartCount");

    const clearCartBtn = document.getElementById("clearCartBtn");
    const checkoutBtn = document.getElementById("checkoutBtn");

    const DELIVERY_CHARGE = 0;
    const DISCOUNT = 0;

    let cart = [];

    // =====================================
    // CSRF TOKEN
    // =====================================

    function getCSRFToken() {

        const cookie = document.cookie
            .split("; ")
            .find(row => row.startsWith("csrftoken="));

        return cookie
            ? decodeURIComponent(cookie.split("=")[1])
            : "";
    }

    // =====================================
    // API REQUEST
    // =====================================

    async function apiRequest(url, method = "GET", body = null) {

        const options = {
            method: method,
            credentials: "same-origin",
            headers: {
                "Accept": "application/json"
            }
        };

        if (method !== "GET") {

            options.headers["Content-Type"] = "application/json";
            options.headers["X-CSRFToken"] = getCSRFToken();

            if (body !== null) {
                options.body = JSON.stringify(body);
            }
        }

        const response = await fetch(url, options);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Cart request failed.");
        }

        return data;
    }

    // =====================================
    // FORMAT PRICE
    // =====================================

    function formatPrice(amount) {
        return "₹" + Number(amount).toLocaleString("en-IN");
    }

    // =====================================
    // SAFE HTML
    // =====================================

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    // =====================================
    // UPDATE CART COUNT
    // =====================================

    function updateCartCount() {

        const totalItems = cart.reduce(
            (total, item) => total + Number(item.quantity || 0),
            0
        );

        if (cartCount) {
            cartCount.textContent = totalItems;
        }

        if (cartItemCount) {
            cartItemCount.textContent = totalItems;
        }
    }

    // =====================================
    // LOAD CART FROM DJANGO
    // =====================================

    async function loadCart() {

        try {

            const data = await apiRequest(API_URL + "get/");

            cart = data.cart || [];

            renderCart();

        } catch (error) {

            console.error("Cart loading error:", error);

            alert("Unable to load your cart. Please login and try again.");

        }
    }

    // =====================================
    // RENDER CART
    // =====================================

    function renderCart() {

        if (!cartItemsContainer) return;

        updateCartCount();

        if (cart.length === 0) {

            cartItemsContainer.innerHTML = "";
            cartItemsContainer.style.display = "none";

            emptyCart.style.display = "block";
            orderSummary.style.display = "none";
            clearCartBtn.style.display = "none";

            subtotalElement.textContent = formatPrice(0);
            deliveryElement.textContent = formatPrice(0);
            discountElement.textContent = formatPrice(0);
            grandTotalElement.textContent = formatPrice(0);

            checkoutBtn.classList.add("disabled");

            return;
        }

        cartItemsContainer.style.display = "block";
        emptyCart.style.display = "none";
        orderSummary.style.display = "block";
        clearCartBtn.style.display = "inline-block";

        checkoutBtn.classList.remove("disabled");

        cartItemsContainer.innerHTML = cart.map(item => {

            const price = Number(item.price) || 0;
            const quantity = Number(item.quantity) || 1;
            const stock = Number(item.stock_quantity) || 0;
            const itemTotal = price * quantity;

            return `
                <div class="cart-item">

                    <div class="cart-product-info">

                        <div class="cart-product-image">
                            <img
                                src="${escapeHTML(item.image || "")}"
                                alt="${escapeHTML(item.name || "Product")}"
                                onerror="this.style.display='none'"
                            >
                        </div>

                        <div class="cart-product-details">

                            <h3>${escapeHTML(item.name || "Product")}</h3>

                            <p>Handcrafted with love ♡</p>

                            <button class="remove-item"
                                data-remove="${item.id}">
                                Remove
                            </button>

                        </div>

                    </div>

                    <div class="cart-price">
                        ${formatPrice(price)}
                    </div>

                    <div class="quantity-control">

                        <button
                            data-id="${item.id}"
                            data-change="-1"
                            aria-label="Decrease quantity"
                            ${quantity <= 1 ? "disabled" : ""}>
                            −
                        </button>

                        <span>${quantity}</span>

                        <button
                            data-id="${item.id}"
                            data-change="1"
                            aria-label="Increase quantity"
                            ${quantity >= stock ? "disabled" : ""}>
                            +
                        </button>

                    </div>

                    <div class="cart-item-total">
                        ${formatPrice(itemTotal)}
                    </div>

                </div>
            `;

        }).join("");

        updateOrderSummary();
    }

    // =====================================
    // ORDER SUMMARY
    // =====================================

    function updateOrderSummary() {

        const subtotal = cart.reduce((total, item) => {

            return total +
                (Number(item.price) || 0) *
                (Number(item.quantity) || 1);

        }, 0);

        const grandTotal = subtotal + DELIVERY_CHARGE - DISCOUNT;

        subtotalElement.textContent = formatPrice(subtotal);
        deliveryElement.textContent = formatPrice(DELIVERY_CHARGE);
        discountElement.textContent = formatPrice(DISCOUNT);
        grandTotalElement.textContent = formatPrice(grandTotal);
    }

    // =====================================
    // CHANGE QUANTITY
    // =====================================

    async function changeQuantity(productId, change) {

        const item = cart.find(
            item => String(item.id) === String(productId)
        );

        if (!item) return;

        const newQuantity = Number(item.quantity) + change;

        if (newQuantity < 1) return;

        if (newQuantity > Number(item.stock_quantity)) {
            alert("Available stock limit reached.");
            return;
        }

        try {

            const data = await apiRequest(
                API_URL + "update/" + productId + "/",
                "POST",
                { quantity: newQuantity }
            );

            item.quantity = data.quantity;

            renderCart();

        } catch (error) {

            alert(error.message);

        }
    }

    // =====================================
    // REMOVE CART ITEM
    // =====================================

    async function removeCartItem(productId) {

        try {

            await apiRequest(
                API_URL + "remove/" + productId + "/",
                "POST"
            );

            cart = cart.filter(
                item => String(item.id) !== String(productId)
            );

            renderCart();

        } catch (error) {

            alert(error.message);

        }
    }

    // =====================================
    // CLEAR ENTIRE CART
    // =====================================

    if (clearCartBtn) {

        clearCartBtn.addEventListener("click", async function () {

            if (cart.length === 0) return;

            const confirmClear = confirm(
                "Are you sure you want to remove all products from your cart?"
            );

            if (!confirmClear) return;

            try {

                await apiRequest(API_URL + "clear/", "POST");

                cart = [];

                renderCart();

            } catch (error) {

                alert(error.message);

            }

        });
    }

    // =====================================
    // CART BUTTON EVENTS
    // =====================================

    if (cartItemsContainer) {

        cartItemsContainer.addEventListener("click", function (event) {

            const removeButton = event.target.closest("[data-remove]");

            const quantityButton = event.target.closest("[data-change]");

            if (removeButton) {

                removeCartItem(removeButton.dataset.remove);

            }

            if (quantityButton) {

                changeQuantity(
                    quantityButton.dataset.id,
                    Number(quantityButton.dataset.change)
                );

            }

        });
    }

    // =====================================
    // INITIALIZE
    // =====================================

    loadCart();

});
