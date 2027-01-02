
/* =====================================================
   STARTUPSAKHI — SELLER DASHBOARD
   Django Backend Connected
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // ELEMENTS
    // =====================================

    const productsGrid = document.getElementById("productsGrid");

    const dashboardSellerName = document.getElementById("dashboardSellerName");
    const dashboardProfileName = document.getElementById("dashboardProfileName");
    const dashboardAvatar = document.getElementById("dashboardAvatar");

    const dashboardSales = document.getElementById("dashboardSales");
    const dashboardOrders = document.getElementById("dashboardOrders");
    const dashboardProducts = document.getElementById("dashboardProducts");
    const dashboardPendingOrders = document.getElementById("dashboardPendingOrders");

    const salesTotal = document.getElementById("salesTotal");
    const salesSubtitle = document.getElementById("salesSubtitle");
    const currentDate = document.getElementById("currentDate");


    // =====================================
    // DISPLAY CURRENT DATE
    // =====================================

    if (currentDate) {

        currentDate.textContent = new Date().toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );

    }


    // =====================================
    // LOAD SELLER BUSINESS PROFILE
    // =====================================

    async function loadSellerProfile() {

        try {

            const response = await fetch(
                "/store/seller/business-profile/get/",
                {
                    method: "GET",
                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error("Unable to load seller profile");
            }

            const profile = data.profile;

            if (!profile) return;

            const sellerName = profile.seller_name || "Seller";
            if (dashboardSellerName) {
                dashboardSellerName.textContent = sellerName;
            }

            if (dashboardProfileName) {
                dashboardProfileName.textContent = sellerName;
            }

            if (dashboardAvatar) {
                dashboardAvatar.textContent = sellerName
                    .trim()
                    .charAt(0)
                    .toUpperCase();
            }

        } catch (error) {

            console.error("Seller Profile Error:", error);

        }

    }


    // =====================================
    // DISPLAY SELLER PRODUCTS
    // =====================================

    async function displayProducts() {

        if (!productsGrid) return;

        productsGrid.innerHTML = `
            <p>Loading your products...</p>
        `;

        try {

            const response = await fetch(
                "/store/seller/products/get/",
                {
                    method: "GET",
                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to fetch products"
                );
            }

            const products = data.products || [];

            // =====================================
            // UPDATE ACTIVE PRODUCT COUNT
            // =====================================

            if (dashboardProducts) {

                dashboardProducts.textContent =
                    data.active_products ?? 0;

            }

            // =====================================
            // NO PRODUCTS
            // =====================================

            if (products.length === 0) {

                productsGrid.innerHTML = `
                    <p>You haven't added any products yet.</p>
                `;

                return;
            }

            // =====================================
            // DISPLAY PRODUCTS
            // =====================================

            productsGrid.innerHTML = products.map(product => {

                const image = product.images && product.images.length > 0
                    ? product.images[0]
                    : "../../assets/seller_dashboard/images/no-image.png";

                return `

                    <div class="product-card">

                        <div class="product-image-wrapper">

                            <img
                                src="${image}"
                                alt="${product.name}"
                                class="product-image"
                                onerror="this.style.display='none'"
                            >

                        </div>

                        <div class="product-details">

                            <h3 class="product-name">
                                ${product.name}
                            </h3>

                            <p class="product-price">
                                ₹${product.selling_price}
                            </p>

                            <p class="product-stock">
                                Stock: ${product.stock_quantity}
                            </p>

                            <p class="product-category">
                                ${product.category}
                            </p>

                            <span class="product-status status-${product.status}">
                                ${product.status}
                            </span>

                            <a
                                href="edit_product.html?id=${product.id}"
                                class="edit-product-btn"
                            >
                                Edit Product
                            </a>

                        </div>

                    </div>

                `;

            }).join("");

        } catch (error) {

            console.error(
                "Seller Dashboard Product Error:",
                error
            );

            productsGrid.innerHTML = `
                <p>Unable to load products. Please try again.</p>
            `;

        }

    }


    // =====================================
    // INITIAL DASHBOARD VALUES
    // =====================================

    if (dashboardSales) {
        dashboardSales.textContent = "₹0";
    }

    if (dashboardOrders) {
        dashboardOrders.textContent = "0";
    }

    if (dashboardPendingOrders) {
        dashboardPendingOrders.textContent = "0";
    }

    if (salesTotal) {
        salesTotal.textContent = "₹0";
    }

    if (salesSubtitle) {
        salesSubtitle.textContent = "Sales data will appear here";
    }


    // =====================================
    // LOAD DASHBOARD DATA
    // =====================================

    loadSellerProfile();

    displayProducts();


    // =====================================
    // MY PRODUCTS SUBMENU TOGGLE
    // =====================================

    const productsMenuToggle = document.getElementById(
        "productsMenuToggle"
    );

    if (productsMenuToggle) {

        productsMenuToggle.addEventListener("click", function () {

            const navGroup = this.closest(".nav-group");

            if (navGroup) {

                navGroup.classList.toggle("open");

                this.setAttribute(
                    "aria-expanded",
                    navGroup.classList.contains("open")
                );

            }

        });

    }

});
