
/* =====================================
   STARTUPSAKHI — WISHLIST JS
   FULL DJANGO BACKEND CONNECTED
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "/store/customer/wishlist/";
    const CART_API_URL = "/store/customer/cart/";

    const wishlistGrid = document.getElementById("wishlistGrid");
    const emptyWishlist = document.getElementById("emptyState");
    const wishlistCount = document.getElementById("wishlistCount");
    const clearWishlistBtn = document.getElementById("clearWishlist");

    let wishlistProducts = [];

    // =====================================
    // CSRF TOKEN
    // =====================================

    function getCSRFToken() {
        const cookie = document.cookie
            .split("; ")
            .find(row => row.startsWith("csrftoken="));

        return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
    }

    // =====================================
    // API REQUEST
    // =====================================

    async function apiRequest(url, method = "GET", body = null) {

        const options = {
            method: method,
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            }
        };

        if (method !== "GET") {
            options.headers["X-CSRFToken"] = getCSRFToken();
        }

        if (body !== null) {
            options.body = JSON.stringify(body);
        }

        const response = await fetch(url, options);

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Something went wrong.");
        }

        return data;
    }

    // =====================================
    // LOAD WISHLIST FROM DATABASE
    // =====================================

    async function loadWishlist() {

        try {

            const data = await apiRequest(API_URL + "get/");

            wishlistProducts = data.wishlist || [];

            renderWishlist();

        } catch (error) {

            console.error("Wishlist loading error:", error);

            alert("Unable to load your wishlist. Please login and try again.");
        }
    }

    // =====================================
    // RENDER WISHLIST
    // =====================================

    function renderWishlist() {

        if (!wishlistGrid || !emptyWishlist || !wishlistCount) return;

        wishlistCount.textContent =
            `${wishlistProducts.length} ${wishlistProducts.length === 1 ? "item" : "items"} saved for later`;

        if (wishlistProducts.length === 0) {

            wishlistGrid.innerHTML = "";
            wishlistGrid.hidden = true;
            emptyWishlist.hidden = false;

            if (clearWishlistBtn) {
                clearWishlistBtn.hidden = true;
            }

            return;
        }

        wishlistGrid.hidden = false;
        emptyWishlist.hidden = true;

        if (clearWishlistBtn) {
            clearWishlistBtn.hidden = false;
        }

        wishlistGrid.innerHTML = wishlistProducts.map(product => `

            <article class="wishlist-card">

                <button class="remove-wishlist"
                    data-remove="${product.id}"
                    aria-label="Remove ${escapeHTML(product.name)}">

                    <i class="fas fa-times"></i>

                </button>

                <a href="product_details.html?id=${product.id}"
                   class="wishlist-image">

                    <img src="${product.image || '../../assets/customer_home/logo/arcticons_lotus.png'}"
                         alt="${escapeHTML(product.name)}"
                         onerror="this.onerror=null; this.src='../../assets/customer_home/logo/arcticons_lotus.png';">

                </a>

                <div class="wishlist-details">

                    <p class="wishlist-category">
                        ${escapeHTML(product.category || "")}
                    </p>

                    <h3>${escapeHTML(product.name)}</h3>

                    <p class="wishlist-seller">
                        By ${escapeHTML(product.seller || "StartupSakhi Seller")}
                    </p>

                    <p class="wishlist-price">
                        ₹${Number(product.price).toLocaleString("en-IN")}
                    </p>

                    <div class="wishlist-buttons">

                        <button class="add-cart-btn"
                            data-cart="${product.id}">
                            Add to Cart
                        </button>

                        <a href="product_details.html?id=${product.id}"
                           class="view-product-btn">
                            View Product
                        </a>

                    </div>

                </div>

            </article>

        `).join("");
    }

    // =====================================
    // SAFE HTML
    // =====================================

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, function (char) {

            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[char];

        });
    }

    // =====================================
    // REMOVE WISHLIST ITEM
    // =====================================

    async function removeFromWishlist(productId) {

        try {

            await apiRequest(
                API_URL + "remove/" + productId + "/",
                "POST"
            );

            wishlistProducts = wishlistProducts.filter(
                product => String(product.id) !== String(productId)
            );

            renderWishlist();

        } catch (error) {

            alert(error.message);
        }
    }

    // =====================================
    // ADD PRODUCT TO CART — DJANGO
    // =====================================

    async function addWishlistProductToCart(productId, button) {

        const product = wishlistProducts.find(
            item => String(item.id) === String(productId)
        );

        if (!product) return;

        if (button) {
            button.disabled = true;
            button.textContent = "Adding...";
        }

        try {

            const data = await apiRequest(
                CART_API_URL + "add/" + productId + "/",
                "POST",
                { quantity: 1 }
            );

            await updateCartCount();

            alert("Product added to your cart!");

        } catch (error) {

            console.error("Wishlist cart error:", error);

            alert(error.message || "Unable to add product to cart.");

        } finally {

            if (button) {
                button.disabled = false;
                button.textContent = "Add to Cart";
            }
        }
    }

    // =====================================
    // UPDATE CART COUNT FROM DJANGO
    // =====================================

    async function updateCartCount() {

        try {

            const data = await apiRequest(
                CART_API_URL + "get/"
            );

            const cartCount = document.getElementById("cartCount");

            if (cartCount) {
                cartCount.textContent = data.count || 0;
            }

        } catch (error) {

            console.error("Cart count error:", error);
        }
    }

    // =====================================
    // CLEAR ENTIRE WISHLIST
    // =====================================

    if (clearWishlistBtn) {

        clearWishlistBtn.addEventListener("click", async function () {

            if (wishlistProducts.length === 0) return;

            if (!confirm("Are you sure you want to clear your wishlist?")) {
                return;
            }

            try {

                await apiRequest(API_URL + "clear/", "POST");

                wishlistProducts = [];

                renderWishlist();

            } catch (error) {

                alert(error.message);
            }

        });
    }

    // =====================================
    // WISHLIST BUTTON EVENTS
    // =====================================

    if (wishlistGrid) {

        wishlistGrid.addEventListener("click", function (event) {

            const removeButton = event.target.closest("[data-remove]");
            const cartButton = event.target.closest("[data-cart]");

            if (removeButton) {
                removeFromWishlist(removeButton.dataset.remove);
                return;
            }

            if (cartButton) {

                addWishlistProductToCart(
                    cartButton.dataset.cart,
                    cartButton
                );
            }

        });
    }

    // =====================================
    // INITIALIZE
    // =====================================

    updateCartCount();
    loadWishlist();

});
