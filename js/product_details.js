
/* =====================================
   STARTUPSAKHI — PRODUCT DETAILS JS
   FULL DJANGO BACKEND INTEGRATION
===================================== */

const API_URL = "/store/customer/products/";
const CART_API_URL = "/store/customer/cart/";

let product = null;
let isProductWishlisted = false;

// =====================================
// GET PRODUCT ID FROM URL
// =====================================

const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

// =====================================
// HTML ESCAPE HELPER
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
// CSRF TOKEN
// =====================================

function getCSRFToken() {
    const cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("csrftoken="));

    return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
}

// =====================================
// UPDATE CART COUNT FROM DJANGO
// =====================================

async function updateDetailCartCount() {

    try {

        const response = await fetch(
            `${CART_API_URL}get/`,
            {
                method: "GET",
                credentials: "same-origin",
                headers: {
                    "Accept": "application/json"
                }
            }
        );

        if (response.redirected) return;

        const data = await response.json();

        if (!response.ok || !data.success) return;

        const cartCount = document.getElementById("cartCount");

        if (cartCount) {
            cartCount.textContent = data.count || 0;
        }

    } catch (error) {
        console.error("Cart count error:", error);
    }
}

// =====================================
// FETCH PRODUCT FROM DJANGO
// =====================================

async function fetchProductDetails() {

    if (!productId || !/^\d+$/.test(productId)) {
        showProductNotFound();
        return;
    }

    try {

        const response = await fetch(
            `${API_URL}${productId}/`,
            {
                method: "GET",
                credentials: "same-origin",
                headers: {
                    "Accept": "application/json"
                }
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load product.");
        }

        product = data.product;

        renderProduct();

        renderRelatedProducts(data.related_products || []);

        await checkWishlistStatus();

    } catch (error) {

        console.error("Product details error:", error);

        showProductNotFound(
            "Unable to load this product. Please try again."
        );
    }
}

// =====================================
// PRODUCT NOT FOUND
// =====================================

function showProductNotFound(
    message = "Product not found or unavailable."
) {

    const layout = document.querySelector(".product-details-layout");

    if (layout) {
        layout.innerHTML = `
            <div class="empty-state">
                <h3>Product not found</h3>
                <p>${escapeHTML(message)}</p>
                <a href="product.html">Explore Products</a>
            </div>
        `;
    }

    const relatedSection = document.querySelector(".related-section");

    if (relatedSection) {
        relatedSection.hidden = true;
    }
}

// =====================================
// RENDER PRODUCT DETAILS
// =====================================

function renderProduct() {

    if (!product) return;

    const detailImage = document.getElementById("detailImage");

    if (detailImage) {

        const imageUrl = product.images && product.images.length
            ? product.images[0]
            : "../../assets/customer_home/logo/arcticons_lotus.png";

        detailImage.src = imageUrl;
        detailImage.alt = product.name;

        detailImage.onerror = function () {
            this.onerror = null;
            this.src = "../../assets/customer_home/logo/arcticons_lotus.png";
        };
    }

    document.getElementById("detailName").textContent =
        product.name;

    document.getElementById("detailCategory").textContent =
        product.category;

    document.getElementById("detailSeller").textContent =
        product.store_name
            ? `${product.seller_name} · ${product.store_name}`
            : product.seller_name;

    document.getElementById("detailPrice").textContent =
        `₹${Number(product.selling_price).toLocaleString("en-IN")}`;

    document.getElementById("detailDescription").textContent =
        product.description;

    const quantityInput = document.getElementById("quantity");

    if (quantityInput) {
        quantityInput.value = 1;
        quantityInput.max = Math.min(10, product.stock_quantity);
    }

    updateStockAvailability();
}

// =====================================
// STOCK AVAILABILITY
// =====================================

function updateStockAvailability() {

    const buttons = [
        document.getElementById("addToCartBtn"),
        document.getElementById("buyNowBtn")
    ];

    const outOfStock = Number(product.stock_quantity) <= 0;

    buttons.forEach(button => {
        if (button) {
            button.disabled = outOfStock;
        }
    });

    if (outOfStock) {

        const addButton = document.getElementById("addToCartBtn");

        if (addButton) {
            addButton.textContent = "Out of Stock";
        }
    }
}

// =====================================
// WISHLIST — DJANGO BACKEND
// =====================================

async function checkWishlistStatus() {

    if (!product) return;

    try {

        const response = await fetch(
            "/store/customer/wishlist/get/",
            {
                method: "GET",
                credentials: "same-origin",
                headers: {
                    "Accept": "application/json"
                }
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to check wishlist.");
        }

        isProductWishlisted = (data.wishlist || []).some(
            item => String(item.id) === String(product.id)
        );

        updateWishlistButton();

    } catch (error) {

        console.error("Wishlist status error:", error);
    }
}

// =====================================
// UPDATE WISHLIST BUTTON
// =====================================

function updateWishlistButton() {

    const button = document.getElementById("addToWishlistBtn");

    if (!button) return;

    button.classList.toggle("active", isProductWishlisted);

    button.innerHTML = isProductWishlisted
        ? '<i class="fas fa-heart"></i>'
        : '<i class="far fa-heart"></i>';
}

// =====================================
// ADD / REMOVE WISHLIST
// =====================================

async function toggleWishlist() {

    if (!product) return;

    const button = document.getElementById("addToWishlistBtn");

    if (button) button.disabled = true;

    try {

        const url = isProductWishlisted
            ? `/store/customer/wishlist/remove/${product.id}/`
            : `/store/customer/wishlist/add/${product.id}/`;

        const response = await fetch(url, {
            method: "POST",
            credentials: "same-origin",
            headers: {
                "X-CSRFToken": getCSRFToken(),
                "Content-Type": "application/json"
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Wishlist update failed.");
        }

        isProductWishlisted = !isProductWishlisted;

        updateWishlistButton();

        alert(
            isProductWishlisted
                ? "Added to wishlist!"
                : "Removed from wishlist!"
        );

    } catch (error) {

        console.error("Wishlist update error:", error);
        alert(error.message);

    } finally {

        if (button) button.disabled = false;
    }
}

// =====================================
// ADD PRODUCT TO CART — DJANGO DATABASE
// =====================================

async function addProductToCart(quantity = 1) {

    if (!product) return false;

    quantity = Number(quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
        alert("Please select a valid quantity.");
        return false;
    }

    if (Number(product.stock_quantity) <= 0) {
        alert("Sorry, this product is currently out of stock.");
        return false;
    }

    try {

        const response = await fetch(
            `${CART_API_URL}add/${product.id}/`,
            {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "X-CSRFToken": getCSRFToken(),
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    quantity: quantity
                })
            }
        );

        if (response.redirected) {
            window.location.href = response.url;
            return false;
        }

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to add product to cart.");
        }

        await updateDetailCartCount();

        return true;

    } catch (error) {

        console.error("Add to cart error:", error);

        alert(error.message || "Something went wrong. Please try again.");

        return false;
    }
}

// =====================================
// RELATED PRODUCTS
// =====================================

function renderRelatedProducts(related) {

    const grid = document.getElementById("relatedProducts");

    if (!grid) return;

    if (!related.length) {
        grid.innerHTML = "<p>More creations coming soon.</p>";
        return;
    }

    grid.innerHTML = related.map(item => {

        const image = item.image ||
            "../../assets/customer_home/logo/arcticons_lotus.png";

        return `
            <article class="related-card">

                <a href="product_details.html?id=${encodeURIComponent(item.id)}">
                    <img
                        src="${escapeHTML(image)}"
                        alt="${escapeHTML(item.name)}"
                        onerror="this.onerror=null;this.src='../../assets/customer_home/logo/arcticons_lotus.png'"
                    >
                </a>

                <div class="related-card-info">

                    <h3>${escapeHTML(item.name)}</h3>

                    <p>${escapeHTML(item.seller_name)}</p>

                    <strong>
                        ₹${Number(item.selling_price).toLocaleString("en-IN")}
                    </strong>

                    <br>

                    <a href="product_details.html?id=${encodeURIComponent(item.id)}">
                        View Details →
                    </a>

                </div>

            </article>
        `;

    }).join("");
}

// =====================================
// PAGE INITIALIZATION
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    updateDetailCartCount();

    fetchProductDetails();

    const quantityInput = document.getElementById("quantity");

    const decreaseButton = document.getElementById("decreaseQty");
    const increaseButton = document.getElementById("increaseQty");

    // DECREASE QUANTITY

    decreaseButton?.addEventListener("click", () => {

        if (!quantityInput) return;

        quantityInput.value = Math.max(
            1,
            Number(quantityInput.value) - 1
        );
    });

    // INCREASE QUANTITY

    increaseButton?.addEventListener("click", () => {

        if (!quantityInput || !product) return;

        const maxStock = Math.min(
            10,
            Number(product.stock_quantity)
        );

        quantityInput.value = Math.min(
            maxStock,
            Number(quantityInput.value) + 1
        );
    });

    // VALIDATE QUANTITY

    quantityInput?.addEventListener("change", () => {

        if (!product) return;

        const maxStock = Math.min(
            10,
            Number(product.stock_quantity)
        );

        quantityInput.value = Math.min(
            maxStock,
            Math.max(1, Number(quantityInput.value) || 1)
        );
    });

    // ADD TO CART

    document.getElementById("addToCartBtn")
        ?.addEventListener("click", async function () {

            const quantity = Number(quantityInput?.value || 1);

            this.disabled = true;

            const success = await addProductToCart(quantity);

            if (success) {
                alert("Product added to your cart!");
            }

            if (product && Number(product.stock_quantity) > 0) {
                this.disabled = false;
            }
        });

    // WISHLIST

    document.getElementById("addToWishlistBtn")
        ?.addEventListener("click", toggleWishlist);

    // BUY NOW

    document.getElementById("buyNowBtn")
        ?.addEventListener("click", async function () {

            const quantity = Number(quantityInput?.value || 1);

            this.disabled = true;

            const success = await addProductToCart(quantity);

            if (success) {
                window.location.href = "cart.html";
            } else if (product && Number(product.stock_quantity) > 0) {
                this.disabled = false;
            }
        });

});
