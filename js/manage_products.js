
/* =====================================================
   STARTUPSAKHI — MANAGE PRODUCTS JS
   DATABASE CONNECTED VERSION
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // ELEMENTS
    // =====================================

    const productTableBody = document.getElementById("productTableBody");
    const productSearch = document.getElementById("productSearch");
    const productStatusFilter = document.getElementById("productStatusFilter");
    const productEmptyMessage = document.getElementById("productEmptyMessage");

    const totalProducts = document.getElementById("totalProducts");
    const pendingProducts = document.getElementById("pendingProducts");
    const approvedProducts = document.getElementById("approvedProducts");
    const rejectedProducts = document.getElementById("rejectedProducts");

    if (!productTableBody) {
        console.error("Product table not found!");
        return;
    }

    // Django API URLs
    const PRODUCTS_API = "/store/admin/products/";

    let products = [];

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
    // SAFE HTML
    // =====================================

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);

    }

    // =====================================
    // UPDATE STATISTICS
    // =====================================

    function updateStatistics() {

        if (totalProducts) {
            totalProducts.textContent = products.length;
        }

        if (pendingProducts) {
            pendingProducts.textContent =
                products.filter(p => p.status === "pending").length;
        }

        if (approvedProducts) {
            approvedProducts.textContent =
                products.filter(p => p.status === "approved").length;
        }

        if (rejectedProducts) {
            rejectedProducts.textContent =
                products.filter(p => p.status === "rejected").length;
        }

    }

    // =====================================
    // UPDATE PRODUCT ACTIONS
    // =====================================

    function getProductActions(status) {

        if (status === "pending") {

            return `
                <button type="button"
                    class="product-action-btn accept-btn"
                    data-action="accept">
                    Accept
                </button>

                <button type="button"
                    class="product-action-btn reject-btn"
                    data-action="reject">
                    Reject
                </button>

                <button type="button"
                    class="product-action-btn view-btn"
                    data-action="view">
                    View
                </button>
            `;

        }

        return `
            <button type="button"
                class="product-action-btn view-btn"
                data-action="view">
                View
            </button>

            <button type="button"
                class="product-action-btn remove-btn"
                data-action="remove">
                Remove
            </button>
        `;

    }

    // =====================================
    // RENDER PRODUCTS
    // =====================================

    function renderProducts() {

        productTableBody.innerHTML = "";

        if (products.length === 0) {

            productTableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align:center;padding:25px;">
                        No products have been submitted yet.
                    </td>
                </tr>
            `;

            updateStatistics();

            if (productEmptyMessage) {
                productEmptyMessage.hidden = true;
            }

            return;
        }

        products.forEach(product => {

            const row = document.createElement("tr");

            row.dataset.id = product.id;
            row.dataset.status = product.status;
            row.dataset.name = product.name;
            row.dataset.seller = product.seller;
            row.dataset.category = product.category;
            row.dataset.price = product.price;
            row.dataset.stock = product.stock;
            row.dataset.description = product.description;
            row.dataset.date = product.date;

            const statusClass = escapeHTML(product.status);
            const statusLabel = statusClass.charAt(0).toUpperCase()
                + statusClass.slice(1);

            row.innerHTML = `

                <td>
                    <div class="product-name-cell">

                        <div class="product-placeholder">
                            <i class="fa-solid fa-box"></i>
                        </div>

                        <div>
                            <strong>${escapeHTML(product.name)}</strong>
                            <span>Product ID: SS-P${product.id}</span>
                        </div>

                    </div>
                </td>

                <td>${escapeHTML(product.seller)}</td>

                <td>${escapeHTML(product.category)}</td>

                <td>₹${escapeHTML(product.price)}</td>

                <td>${escapeHTML(product.stock)}</td>

                <td>
                    <span class="product-status ${statusClass}">
                        ${escapeHTML(statusLabel)}
                    </span>
                </td>

                <td>
                    <div class="product-actions">
                        ${getProductActions(product.status)}
                    </div>
                </td>

            `;

            productTableBody.appendChild(row);

        });

        updateStatistics();
        filterProducts();

    }

    // =====================================
    // LOAD PRODUCTS FROM DATABASE
    // =====================================

    async function loadProducts() {

        try {

            productTableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align:center;padding:25px;">
                        Loading products...
                    </td>
                </tr>
            `;

            const response = await fetch(PRODUCTS_API, {
                method: "GET",
                credentials: "same-origin"
            });

            if (!response.ok) {
                throw new Error("Unable to load products. Please check admin login.");
            }

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.message || "Unable to load products.");
            }

            products = data.products;

            renderProducts();

        } catch (error) {

            console.error("Product loading error:", error);

            productTableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align:center;padding:25px;">
                        Unable to load products. Please log in as Admin and try again.
                    </td>
                </tr>
            `;

        }

    }

    // =====================================
    // FILTER PRODUCTS
    // =====================================

    function filterProducts() {

        const searchText = productSearch
            ? productSearch.value.toLowerCase().trim()
            : "";

        const selectedStatus = productStatusFilter
            ? productStatusFilter.value
            : "all";

        const rows = productTableBody.querySelectorAll("tr[data-status]");

        let visibleCount = 0;

        rows.forEach(row => {

            const searchableText = [
                row.dataset.name,
                row.dataset.seller,
                row.dataset.category,
                row.dataset.price,
                row.dataset.stock
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(searchText);

            const matchesStatus =
                selectedStatus === "all" ||
                row.dataset.status === selectedStatus;

            const shouldShow = matchesSearch && matchesStatus;

            row.hidden = !shouldShow;

            const detailRow = row.nextElementSibling;

            if (detailRow &&
                detailRow.classList.contains("product-detail-row")) {
                detailRow.hidden = !shouldShow;
            }

            if (shouldShow) visibleCount++;

        });

        if (productEmptyMessage) {
            productEmptyMessage.hidden = visibleCount !== 0;
        }

    }

    // =====================================
    // CLOSE PRODUCT DETAILS
    // =====================================

    function closeProductDetails() {

        productTableBody
            .querySelectorAll(".product-detail-row")
            .forEach(row => row.remove());

    }

    // =====================================
    // VIEW PRODUCT DETAILS
    // =====================================

    function showProductDetails(row) {

        const existingDetail = row.nextElementSibling;

        if (existingDetail &&
            existingDetail.classList.contains("product-detail-row")) {

            existingDetail.remove();
            return;

        }

        closeProductDetails();

        const product = products.find(
            p => String(p.id) === row.dataset.id
        );

        if (!product) return;

        const detailRow = document.createElement("tr");

        detailRow.className = "product-detail-row";

        detailRow.innerHTML = `

            <td colspan="7">

                <div class="product-detail-content">

                    <h3>Product Details</h3>

                    <div class="product-detail-grid">

                        <div class="product-detail-item">
                            <span>Product Name</span>
                            <strong>${escapeHTML(product.name)}</strong>
                        </div>

                        <div class="product-detail-item">
                            <span>Seller Name</span>
                            <strong>${escapeHTML(product.seller)}</strong>
                        </div>

                        <div class="product-detail-item">
                            <span>Category</span>
                            <strong>${escapeHTML(product.category)}</strong>
                        </div>

                        <div class="product-detail-item">
                            <span>Subcategory</span>
                            <strong>${escapeHTML(product.subcategory)}</strong>
                        </div>

                        <div class="product-detail-item">
                            <span>Product Price</span>
                            <strong>₹${escapeHTML(product.price)}</strong>
                        </div>

                        <div class="product-detail-item">
                            <span>Available Stock</span>
                            <strong>${escapeHTML(product.stock)} units</strong>
                        </div>

                        <div class="product-detail-item">
                            <span>Submission Date</span>
                            <strong>${escapeHTML(product.date)}</strong>
                        </div>

                        <div class="product-detail-item">
                            <span>Current Status</span>
                            <strong>${escapeHTML(product.status)}</strong>
                        </div>

                        <div class="product-detail-item">
                            <span>Description</span>
                            <strong>${escapeHTML(product.description)}</strong>
                        </div>

                    </div>

                </div>

            </td>

        `;

        row.after(detailRow);

    }

    // =====================================
    // UPDATE PRODUCT STATUS IN DATABASE
    // =====================================

    async function updateProductStatus(row, newStatus) {

        const productId = row.dataset.id;
        const productName = row.dataset.name;

        const confirmed = confirm(
            `Are you sure you want to ${newStatus} "${productName}"?`
        );

        if (!confirmed) return;

        try {

            const response = await fetch(
                `${PRODUCTS_API}${productId}/status/`,
                {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRFToken": getCSRFToken()
                    },
                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Status update failed.");
            }

            const product = products.find(
                p => String(p.id) === String(productId)
            );

            if (product) {
                product.status = newStatus;
            }

            closeProductDetails();
            renderProducts();

            alert(data.message);

        } catch (error) {

            console.error("Status update error:", error);
            alert(error.message);

        }

    }

    // =====================================
    // DELETE PRODUCT FROM DATABASE
    // =====================================

    async function removeProduct(row) {

        const productId = row.dataset.id;
        const productName = row.dataset.name;

        const confirmed = confirm(
            `Are you sure you want to remove "${productName}" permanently?`
        );

        if (!confirmed) return;

        try {

            const response = await fetch(
                `${PRODUCTS_API}${productId}/delete/`,
                {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "X-CSRFToken": getCSRFToken()
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Product removal failed.");
            }

            products = products.filter(
                p => String(p.id) !== String(productId)
            );

            closeProductDetails();
            renderProducts();

            alert(data.message);

        } catch (error) {

            console.error("Product removal error:", error);
            alert(error.message);

        }

    }

    // =====================================
    // BUTTON CLICK EVENTS
    // =====================================

    productTableBody.addEventListener("click", function (event) {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const row = button.closest("tr[data-status]");

        if (!row) return;

        const action = button.dataset.action;

        if (action === "accept") {
            updateProductStatus(row, "approved");
        }

        else if (action === "reject") {
            updateProductStatus(row, "rejected");
        }

        else if (action === "view") {
            showProductDetails(row);
        }

        else if (action === "remove") {
            removeProduct(row);
        }

    });

    // =====================================
    // SEARCH EVENT
    // =====================================

    if (productSearch) {

        productSearch.addEventListener("input", function () {
            closeProductDetails();
            filterProducts();
        });

    }

    // =====================================
    // FILTER EVENT
    // =====================================

    if (productStatusFilter) {

        productStatusFilter.addEventListener("change", function () {
            closeProductDetails();
            filterProducts();
        });

    }

    // =====================================
    // INITIAL LOAD
    // =====================================

    loadProducts();

});
