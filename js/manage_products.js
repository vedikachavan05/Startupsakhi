
/* =====================================================
   STARTUPSAKHI — MANAGE PRODUCTS JS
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


    // =====================================
    // SAFE HTML
    // =====================================

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, function (character) {

            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[character];

        });

    }


    // =====================================
    // GET PRODUCT ROWS
    // =====================================

    function getProductRows() {

        return Array.from(
            productTableBody.querySelectorAll("tr[data-status]")
        );

    }


    // =====================================
    // UPDATE STATISTICS
    // =====================================

    function updateStatistics() {

        const rows = getProductRows();

        let pending = 0;
        let approved = 0;
        let rejected = 0;

        rows.forEach(function (row) {

            const status = row.dataset.status;

            if (status === "pending") pending++;
            else if (status === "approved") approved++;
            else if (status === "rejected") rejected++;

        });

        if (totalProducts) {
            totalProducts.textContent = rows.length;
        }

        if (pendingProducts) {
            pendingProducts.textContent = pending;
        }

        if (approvedProducts) {
            approvedProducts.textContent = approved;
        }

        if (rejectedProducts) {
            rejectedProducts.textContent = rejected;
        }

    }


    // =====================================
    // UPDATE ACTION BUTTONS
    // =====================================

    function updateProductActions(row) {

        const status = row.dataset.status;
        const actionsCell = row.querySelector(".product-actions");

        if (!actionsCell) return;

        if (status === "pending") {

            actionsCell.innerHTML = `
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

        } else {

            actionsCell.innerHTML = `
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

    }


    // =====================================
    // UPDATE STATUS BADGE
    // =====================================

    function updateStatusBadge(row) {

        const statusCell = row.querySelector(".product-status");

        if (!statusCell) return;

        const status = row.dataset.status;

        statusCell.className = "product-status " + status;

        statusCell.textContent =
            status.charAt(0).toUpperCase() + status.slice(1);

    }


    // =====================================
    // CLOSE PRODUCT DETAILS
    // =====================================

    function closeProductDetails() {

        productTableBody
            .querySelectorAll(".product-detail-row")
            .forEach(function (row) {
                row.remove();
            });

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

        const rows = getProductRows();

        let visibleCount = 0;

        rows.forEach(function (row) {

            const name = row.dataset.name || "";
            const seller = row.dataset.seller || "";
            const category = row.dataset.category || "";
            const price = row.dataset.price || "";
            const stock = row.dataset.stock || "";

            const searchableText =
                `${name} ${seller} ${category} ${price} ${stock}`.toLowerCase();

            const matchesSearch =
                searchableText.includes(searchText);

            const matchesStatus =
                selectedStatus === "all" ||
                row.dataset.status === selectedStatus;

            const shouldShow = matchesSearch && matchesStatus;

            row.hidden = !shouldShow;

            const detailRow = row.nextElementSibling;

            if (
                detailRow &&
                detailRow.classList.contains("product-detail-row")
            ) {
                detailRow.hidden = !shouldShow;
            }

            if (shouldShow) {
                visibleCount++;
            }

        });

        if (productEmptyMessage) {
            productEmptyMessage.hidden = visibleCount !== 0;
        }

    }


    // =====================================
    // VIEW PRODUCT DETAILS
    // =====================================

    function showProductDetails(row) {

        const existingDetail = row.nextElementSibling;

        if (
            existingDetail &&
            existingDetail.classList.contains("product-detail-row")
        ) {

            existingDetail.remove();
            return;

        }

        closeProductDetails();

        const name = escapeHTML(row.dataset.name);
        const seller = escapeHTML(row.dataset.seller);
        const category = escapeHTML(row.dataset.category);
        const price = escapeHTML(row.dataset.price);
        const stock = escapeHTML(row.dataset.stock);
        const description = escapeHTML(row.dataset.description);
        const date = escapeHTML(row.dataset.date);
        const status = escapeHTML(row.dataset.status);

        const detailRow = document.createElement("tr");

        detailRow.className = "product-detail-row";

        detailRow.innerHTML = `

            <td colspan="7">

                <div class="product-detail-content">

                    <h3>Product Details</h3>

                    <div class="product-detail-grid">

                        <div class="product-detail-item">
                            <span>Product Name</span>
                            <strong>${name}</strong>
                        </div>

                        <div class="product-detail-item">
                            <span>Seller Name</span>
                            <strong>${seller}</strong>
                        </div>

                        <div class="product-detail-item">
                            <span>Category</span>
                            <strong>${category}</strong>
                        </div>

                        <div class="product-detail-item">
                            <span>Product Price</span>
                            <strong>₹${price}</strong>
                        </div>

                        <div class="product-detail-item">
                            <span>Available Stock</span>
                            <strong>${stock} units</strong>
                        </div>

                        <div class="product-detail-item">
                            <span>Submission Date</span>
                            <strong>${date}</strong>
                        </div>

                        <div class="product-detail-item">
                            <span>Current Status</span>
                            <strong>${status}</strong>
                        </div>

                        <div class="product-detail-item">
                            <span>Description</span>
                            <strong>${description}</strong>
                        </div>

                    </div>

                </div>

            </td>

        `;

        row.after(detailRow);

    }


    // =====================================
    // ACCEPT PRODUCT
    // =====================================

    function acceptProduct(row) {

        const productName = row.dataset.name;

        const confirmAction = confirm(
            `Are you sure you want to approve "${productName}"?`
        );

        if (!confirmAction) return;

        row.dataset.status = "approved";

        updateStatusBadge(row);
        updateProductActions(row);

        closeProductDetails();

        updateStatistics();
        filterProducts();

        alert("Product approved successfully!");

    }


    // =====================================
    // REJECT PRODUCT
    // =====================================

    function rejectProduct(row) {

        const productName = row.dataset.name;

        const confirmAction = confirm(
            `Are you sure you want to reject "${productName}"?`
        );

        if (!confirmAction) return;

        row.dataset.status = "rejected";

        updateStatusBadge(row);
        updateProductActions(row);

        closeProductDetails();

        updateStatistics();
        filterProducts();

        alert("Product rejected successfully!");

    }


    // =====================================
    // REMOVE PRODUCT
    // =====================================

    function removeProduct(row) {

        const productName = row.dataset.name;

        const confirmAction = confirm(
            `Are you sure you want to remove "${productName}"?`
        );

        if (!confirmAction) return;

        const detailRow = row.nextElementSibling;

        if (
            detailRow &&
            detailRow.classList.contains("product-detail-row")
        ) {
            detailRow.remove();
        }

        row.remove();

        updateStatistics();
        filterProducts();

        alert("Product removed successfully!");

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

        switch (action) {

            case "accept":
                acceptProduct(row);
                break;

            case "reject":
                rejectProduct(row);
                break;

            case "view":
                showProductDetails(row);
                break;

            case "remove":
                removeProduct(row);
                break;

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

    updateStatistics();
    filterProducts();

});
