
document.addEventListener("DOMContentLoaded", async function () {

    // ==========================================
    // 1. API URLS
    // ==========================================

    const CATEGORY_API = "/store/customer/categories/";
    const PRODUCT_API = "/store/customer/products/";

    // ==========================================
    // 2. HTML ELEMENTS
    // ==========================================

    const categoryGrid = document.getElementById("categoryGrid");

    const productsGrid = document.getElementById(
        "categoryProductsGrid"
    );

    const selectedCategoryTitle = document.getElementById(
        "selectedCategoryTitle"
    );

    const selectedCategoryCount = document.getElementById(
        "selectedCategoryCount"
    );

    const showAllButton = document.getElementById(
        "showAllCategories"
    );

    if (!categoryGrid || !productsGrid) return;

    let categories = [];
    let products = [];

    // ==========================================
    // 3. CATEGORY IMAGE FALLBACKS
    // ==========================================

    const categoryImages = {
        "Pottery & Ceramics":
            "../../assets/category_selection_seller/images/category-pottery.jpeg",

        "Handicrafts":
            "../../assets/category_selection_seller/images/category-handicrafts.jpeg",

        "Homemade Food":
            "../../assets/category_selection_seller/images/category-food.jpeg",

        "Jewellery & Accessories":
            "../../assets/category_selection_seller/images/category-jewellery.jpeg",

        "Textiles & Fashion":
            "../../assets/category_selection_seller/images/category-textiles.jpeg",

        "Home Decor":
            "../../assets/category_selection_seller/images/category-home-decor.jpeg",

        "Beauty & Skincare":
            "../../assets/category_selection_seller/images/category-beauty.jpeg",

        "Art & Paintings":
            "../../assets/category_selection_seller/images/category-art.jpeg"
    };

    // ==========================================
    // 4. SAFE HTML HELPER
    // ==========================================

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, function (char) {

            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[char];
        });
    }

    // ==========================================
    // 5. FETCH CATEGORIES
    // ==========================================

    async function fetchCategories() {

        const response = await fetch(CATEGORY_API, {
            method: "GET",
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Unable to load categories.");
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message || "Category loading failed.");
        }

        categories = data.categories || [];
    }

    // ==========================================
    // 6. FETCH PRODUCTS
    // ==========================================

    async function fetchProducts(categoryName = "") {

        const url = new URL(PRODUCT_API, window.location.origin);

        if (categoryName) {
            url.searchParams.set("category", categoryName);
        }

        const response = await fetch(url, {
            method: "GET",
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Unable to load products.");
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message || "Product loading failed.");
        }

        return data.products || [];
    }

    // ==========================================
    // 7. RENDER CATEGORIES
    // ==========================================

    function renderCategories() {

        categoryGrid.innerHTML = "";

        if (categories.length === 0) {

            categoryGrid.innerHTML = `
                <div class="empty-products">
                    <h3>No categories available</h3>
                    <p>Please check back soon.</p>
                </div>
            `;

            return;
        }

        categories.forEach(category => {

            const count = products.filter(
                product => product.category === category.name
            ).length;

            const categoryImage =
                category.image || categoryImages[category.name] || "";

            const card = document.createElement("div");

            card.className = "category-card";

            card.dataset.category = category.name;

            card.setAttribute("role", "button");
            card.setAttribute("tabindex", "0");

            card.innerHTML = `
                <div class="category-image-wrapper">

                    ${
                        categoryImage
                            ? `
                                <img
                                    src="${escapeHTML(categoryImage)}"
                                    alt="${escapeHTML(category.name)}"
                                    loading="lazy"
                                    onerror="this.style.display='none'"
                                >
                            `
                            : ""
                    }

                </div>

                <div class="category-card-content">

                    <h3>${escapeHTML(category.name)}</h3>

                    <p>${escapeHTML(category.description)}</p>

                    <span class="category-product-count">
                        ${count} Products
                    </span>

                    <span class="explore-category">
                        Explore Category
                        <i class="fas fa-arrow-right"></i>
                    </span>

                </div>
            `;

            categoryGrid.appendChild(card);
        });
    }

    // ==========================================
    // 8. RENDER PRODUCTS
    // ==========================================

    function renderProducts(productList) {

        productsGrid.innerHTML = "";

        if (productList.length === 0) {

            productsGrid.innerHTML = `
                <div class="empty-products">

                    <i class="fas fa-box-open"></i>

                    <h3>No products available yet</h3>

                    <p>
                        We are adding more handmade creations soon.
                    </p>

                </div>
            `;

            return;
        }

        productList.forEach(product => {

            const card = document.createElement("div");

            card.className = "category-product-card";

            const image = product.images && product.images.length
                ? product.images[0]
                : "";

            card.innerHTML = `

                <div class="category-product-image">

                    ${
                        image
                            ? `
                                <img
                                    src="${escapeHTML(image)}"
                                    alt="${escapeHTML(product.name)}"
                                    loading="lazy"
                                    onerror="this.style.display='none'"
                                >
                            `
                            : `
                                <div class="product-placeholder">
                                    <i class="fas fa-image"></i>
                                </div>
                            `
                    }

                </div>

                <div class="category-product-info">

                    <h3>${escapeHTML(product.name)}</h3>

                    <p class="product-seller">
                        By ${escapeHTML(
                            product.store_name ||
                            product.seller_name ||
                            "StartupSakhi Seller"
                        )}
                    </p>

                    <div class="category-product-bottom">

                        <strong class="price">
                            ₹${escapeHTML(product.selling_price)}
                        </strong>

                        <a
                            href="product_details.html?id=${encodeURIComponent(product.id)}"
                            class="view-product-btn"
                        >
                            View Product
                        </a>

                    </div>

                </div>
            `;

            productsGrid.appendChild(card);
        });
    }

    // ==========================================
    // 9. SELECT CATEGORY
    // ==========================================

    async function renderCategoryProducts(
        categoryName,
        shouldScroll = true
    ) {

        selectedCategoryTitle.textContent = categoryName;

        selectedCategoryCount.textContent =
            "Loading products...";

        showAllButton.style.display = "inline-flex";

        document.querySelectorAll(".category-card").forEach(card => {

            card.classList.toggle(
                "selected-category",
                card.dataset.category === categoryName
            );

        });

        try {

            const filteredProducts = await fetchProducts(categoryName);

            selectedCategoryCount.textContent =
                `${filteredProducts.length} handmade products available in this category.`;

            renderProducts(filteredProducts);

            const url = new URL(window.location.href);

            url.searchParams.set("category", categoryName);

            window.history.replaceState({}, "", url);

        } catch (error) {

            console.error("Category products error:", error);

            selectedCategoryCount.textContent =
                "Unable to load products. Please try again.";

        }

        if (shouldScroll) {

            document.getElementById("categoryProductsSection")
                .scrollIntoView({ behavior: "smooth" });

        }
    }

    // ==========================================
    // 10. SHOW ALL PRODUCTS
    // ==========================================

    async function showAllCategories(shouldScroll = true) {

        selectedCategoryTitle.textContent = "All Products";

        selectedCategoryCount.textContent = "Loading products...";

        showAllButton.style.display = "none";

        document.querySelectorAll(".category-card").forEach(card => {
            card.classList.remove("selected-category");
        });

        try {

            products = await fetchProducts();

            selectedCategoryCount.textContent =
                `Explore all ${products.length} handmade products from our entrepreneurs.`;

            renderCategories();

            renderProducts(products);

            const url = new URL(window.location.href);

            url.searchParams.delete("category");

            window.history.replaceState({}, "", url);

        } catch (error) {

            console.error("All products error:", error);

            selectedCategoryCount.textContent =
                "Unable to load products. Please try again.";

        }

        if (shouldScroll) {

            document.getElementById("categoryProductsSection")
                .scrollIntoView({ behavior: "smooth" });

        }
    }

    // ==========================================
    // 11. CATEGORY CLICK
    // ==========================================

    categoryGrid.addEventListener("click", function (event) {

        const card = event.target.closest(".category-card");

        if (card) {

            renderCategoryProducts(card.dataset.category);

        }

    });

    // ==========================================
    // 12. KEYBOARD ACCESSIBILITY
    // ==========================================

    categoryGrid.addEventListener("keydown", function (event) {

        const card = event.target.closest(".category-card");

        if (card && (event.key === "Enter" || event.key === " ")) {

            event.preventDefault();

            renderCategoryProducts(card.dataset.category);

        }

    });

    // ==========================================
    // 13. VIEW ALL BUTTON
    // ==========================================

    showAllButton.addEventListener("click", function () {

        showAllCategories();

    });

    // ==========================================
    // 14. INITIAL PAGE LOAD
    // ==========================================

    try {

        await Promise.all([
            fetchCategories(),
            fetchProducts()
        ]);

        renderCategories();

        const urlParams = new URLSearchParams(
            window.location.search
        );

        const selectedCategory = urlParams.get("category");

        if (
            selectedCategory &&
            categories.some(
                category => category.name === selectedCategory
            )
        ) {

            await renderCategoryProducts(
                selectedCategory,
                false
            );

        } else {

            selectedCategoryTitle.textContent = "All Products";

            selectedCategoryCount.textContent =
                `Explore all ${products.length} handmade products from our entrepreneurs.`;

            renderProducts(products);

            showAllButton.style.display = "none";

        }

    } catch (error) {

        console.error("Customer categories loading error:", error);

        categoryGrid.innerHTML = `
            <div class="empty-products">
                <h3>Unable to load categories</h3>
                <p>Please refresh the page and try again.</p>
            </div>
        `;

        productsGrid.innerHTML = `
            <div class="empty-products">
                <h3>Unable to load products</h3>
                <p>Please try again later.</p>
            </div>
        `;

    }

    // ==========================================
    // 15. UPDATE CART COUNT
    // ==========================================

    if (typeof window.updateCartCount === "function") {

        window.updateCartCount();

    }

});
