
/* =====================================================
   STARTUPSAKHI — CUSTOMER PRODUCTS
   DJANGO BACKEND CONNECTED
===================================================== */

const API_URL = "/store/customer/products/";

let startupSakhiProducts = [];
let selectedCategory = "All";

/* =====================================================
   HTML ESCAPE
===================================================== */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


/* =====================================================
   FETCH PRODUCTS FROM DJANGO
===================================================== */

async function fetchStartupSakhiProducts() {

    const grid = document.getElementById("productGrid");

    grid.innerHTML = "<p>Loading products...</p>";

    try {

        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                "Accept": "application/json"
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load products.");
        }

        startupSakhiProducts = data.products.map(item => ({
            id: item.id,
            name: item.name,
            price: Number(item.selling_price),
            originalPrice: item.original_price
                ? Number(item.original_price)
                : null,
            category: item.category,
            subcategory: item.subcategory,
            seller: item.seller_name,
            store: item.store_name,
            description: item.description,
            image: item.images?.[0] || "",
            stock: Number(item.stock_quantity),
            makingStatus: item.making_status
        }));

        populateCategoryFilters();

        applyProductFilters();

    } catch (error) {

        console.error("Products loading error:", error);

        grid.innerHTML = `
            <div class="empty-state">
                <h3>Unable to load products</h3>
                <p>Please refresh the page and try again.</p>
            </div>
        `;

        document.getElementById("productCount").textContent =
            "Products could not be loaded.";
    }
}


/* =====================================================
   DYNAMIC CATEGORY FILTERS
===================================================== */

function populateCategoryFilters() {

    const categoryContainer = document.querySelector(
        '.filter-group input[name="category"]'
    )?.closest(".filter-group");

    if (!categoryContainer) return;

    const categories = [
        ...new Set(startupSakhiProducts.map(item => item.category))
    ].sort();

    const categoryOptions = categoryContainer.querySelector(
        ".filter-option"
    )?.parentElement;

    if (!categoryOptions) return;

    // Keep All Products and replace the old hardcoded categories.
    const allOption = categoryContainer.querySelector(
        'input[name="category"][value="All"]'
    )?.closest(".filter-option");

    categoryContainer.querySelectorAll(
        'input[name="category"]'
    ).forEach(input => {
        if (input.value !== "All") {
            input.closest(".filter-option")?.remove();
        }
    });

    categories.forEach(category => {

        const label = document.createElement("label");

        label.className = "filter-option";

        label.innerHTML = `
            <input
                type="radio"
                name="category"
                value="${escapeHTML(category)}"
            >
            ${escapeHTML(category)}
        `;

        categoryContainer.appendChild(label);
    });

    if (allOption) {
        allOption.querySelector("input").checked = true;
    }
}


/* =====================================================
   RENDER PRODUCT CARDS
===================================================== */

function renderStartupSakhiProducts(products) {

    const grid = document.getElementById("productGrid");
    const emptyState = document.getElementById("emptyState");

    grid.innerHTML = "";

    if (!products.length) {

        emptyState.hidden = false;
        grid.hidden = true;

        document.getElementById("productCount").textContent =
            "Showing 0 products";

        return;
    }

    emptyState.hidden = true;
    grid.hidden = false;

    document.getElementById("productCount").textContent =
        `Showing ${products.length} product${products.length !== 1 ? "s" : ""}`;

    grid.innerHTML = products.map(product => {

        const image = product.image ||
            "../../assets/customer_home/logo/arcticons_lotus.png";

        const stockMessage = product.stock <= 0
            ? "Out of Stock"
            : "Available";

        return `
            <article class="product-card">

                <a
                    href="product_details.html?id=${encodeURIComponent(product.id)}"
                    class="product-image-link"
                >
                    <img
                        src="${escapeHTML(image)}"
                        alt="${escapeHTML(product.name)}"
                        class="product-image"
                        onerror="this.onerror=null;this.src='../../assets/customer_home/logo/arcticons_lotus.png'"
                    >
                </a>

                <div class="product-card-content">

                    <span class="product-category">
                        ${escapeHTML(product.category)}
                    </span>

                    <h3>
                        ${escapeHTML(product.name)}
                    </h3>

                    <p class="product-seller">
                        By ${escapeHTML(product.seller)}
                    </p>

                    <p class="product-description">
                        ${escapeHTML(product.description)}
                    </p>

                    <div class="product-price">
                        <strong>
                            ₹${product.price.toLocaleString("en-IN")}
                        </strong>

                        ${
                            product.originalPrice &&
                            product.originalPrice > product.price
                                ? `<del>₹${product.originalPrice.toLocaleString("en-IN")}</del>`
                                : ""
                        }
                    </div>

                    <p class="product-stock">
                        ${stockMessage}
                    </p>

                    <a
                        href="product_details.html?id=${encodeURIComponent(product.id)}"
                        class="view-product-btn"
                    >
                        View Details
                    </a>

                </div>

            </article>
        `;

    }).join("");
}


/* =====================================================
   FILTER AND SORT PRODUCTS
===================================================== */

function applyProductFilters() {

    const searchValue = document.getElementById("productSearch")
        .value.trim().toLowerCase();

    const minPrice = Number(
        document.getElementById("minPrice").value
    ) || 0;

    const maxInput = document.getElementById("maxPrice").value;

    const maxPrice = maxInput === ""
        ? Infinity
        : Number(maxInput);

    const sortValue = document.getElementById("sortProducts").value;

    let filteredProducts = startupSakhiProducts.filter(product => {

        const matchesSearch =
            product.name.toLowerCase().includes(searchValue) ||
            product.category.toLowerCase().includes(searchValue) ||
            product.subcategory.toLowerCase().includes(searchValue) ||
            product.seller.toLowerCase().includes(searchValue) ||
            product.store.toLowerCase().includes(searchValue);

        const matchesCategory =
            selectedCategory === "All" ||
            product.category.toLowerCase() ===
            selectedCategory.toLowerCase();

        const matchesPrice =
            product.price >= minPrice &&
            product.price <= maxPrice;

        return matchesSearch && matchesCategory && matchesPrice;
    });

    // Sorting
    if (sortValue === "low-high") {

        filteredProducts.sort((a, b) => a.price - b.price);

    } else if (sortValue === "high-low") {

        filteredProducts.sort((a, b) => b.price - a.price);

    } else {

        // Featured: newest products first.
        // Rating sorting is unavailable until product ratings
        // are added to the backend.
        filteredProducts.sort((a, b) => b.id - a.id);
    }

    renderStartupSakhiProducts(filteredProducts);
}


/* =====================================================
   CLEAR FILTERS
===================================================== */

function clearProductFilters() {

    selectedCategory = "All";

    document.getElementById("productSearch").value = "";
    document.getElementById("minPrice").value = "";
    document.getElementById("maxPrice").value = "";

    document.getElementById(
        'sortProducts'
    ).value = "featured";

    const allRadio = document.querySelector(
        'input[name="category"][value="All"]'
    );

    if (allRadio) {
        allRadio.checked = true;
    }

    applyProductFilters();
}


/* =====================================================
   CART COUNT
===================================================== */

function updateProductCartCount() {

    if (typeof window.updateCartCount === "function") {
        window.updateCartCount();
        return;
    }

    let cart = [];

    try {
        cart = JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
        cart = [];
    }

    const count = cart.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
    );

    const cartCount = document.getElementById("cartCount");

    if (cartCount) {
        cartCount.textContent = count;
    }
}


/* =====================================================
   PAGE INITIALIZATION
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    // Load products from Django.
    fetchStartupSakhiProducts();

    // Search
    document.getElementById("productSearch")
        .addEventListener("input", applyProductFilters);

    // Category selection
    document.addEventListener("change", event => {

        if (event.target.matches('input[name="category"]')) {

            selectedCategory = event.target.value;

            applyProductFilters();
        }
    });

    // Sorting
    document.getElementById("sortProducts")
        .addEventListener("change", applyProductFilters);

    // Apply price filters
    document.getElementById("applyFilters")
        .addEventListener("click", () => {

            const min = document.getElementById("minPrice").value;
            const max = document.getElementById("maxPrice").value;

            if (
                min !== "" &&
                max !== "" &&
                Number(min) > Number(max)
            ) {
                alert("Minimum price cannot be greater than maximum price.");
                return;
            }

            applyProductFilters();
        });

    // Clear all filters
    document.getElementById("clearFilters")
        .addEventListener("click", clearProductFilters);

    // Empty state reset button
    document.getElementById("resetProducts")
        .addEventListener("click", clearProductFilters);

    updateProductCartCount();

});
