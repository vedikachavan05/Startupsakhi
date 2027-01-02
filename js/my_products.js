
/* =========================================
   STARTUPSAKHI — MY PRODUCTS JAVASCRIPT
   Django Backend Connected
========================================= */

document.addEventListener("DOMContentLoaded", async () => {

    const grid = document.getElementById("myProductsGrid");
    const emptyState = document.getElementById("emptyProducts");

    const searchInput = document.getElementById("searchProducts");
    const categoryFilter = document.getElementById("categoryFilter");
    const statusFilter = document.getElementById("statusFilter");

    const modeMessage = document.getElementById("modeMessage");

    const totalProducts = document.getElementById("totalProducts");
    const publishedProducts = document.getElementById("publishedProducts");
    const draftProducts = document.getElementById("draftProducts");

    const tableBody = document.getElementById("inventoryTableBody");

    let products = [];

    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode");

    // =====================================
    // MOBILE SIDEBAR
    // =====================================

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("dashboardSidebar");

    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", () => {
            sidebar.classList.toggle("show");
        });
    }

    // =====================================
    // SUBMENU
    // =====================================

    const menuButton = document.getElementById("productsMenuToggle");

    if (menuButton) {
        menuButton.addEventListener("click", () => {
            const group = menuButton.closest(".nav-group");

            if (!group) return;

            const open = group.classList.toggle("open");
            menuButton.setAttribute("aria-expanded", open);
        });
    }

    // =====================================
    // MODE MESSAGE
    // =====================================

    if (modeMessage) {
        if (mode === "edit") {
            modeMessage.textContent =
                "Select a product below to edit its details.";
        } else if (mode === "remove") {
            modeMessage.textContent =
                "Select a product below to remove it from your store.";
        }
    }

    // =====================================
    // CSRF TOKEN
    // =====================================

    function getCookie(name) {
        const cookies = document.cookie.split(";");

        for (let cookie of cookies) {
            cookie = cookie.trim();

            if (cookie.startsWith(name + "=")) {
                return decodeURIComponent(
                    cookie.substring(name.length + 1)
                );
            }
        }

        return null;
    }

    // =====================================
    // API POST HELPER
    // =====================================

    async function postRequest(url, formData = new FormData()) {

        const response = await fetch(url, {
            method: "POST",
            credentials: "same-origin",
            headers: {
                "X-CSRFToken": getCookie("csrftoken")
            },
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Request failed.");
        }

        return data;
    }

    // =====================================
    // STATUS HELPERS
    // =====================================

    function getDisplayStatus(status) {

        const statuses = {
            approved: "Published",
            pending: "Pending Approval",
            draft: "Draft",
            rejected: "Rejected"
        };

        return statuses[status] || status;
    }

    function getStockStatus(quantity) {

        const stock = Number(quantity) || 0;

        if (stock === 0) {
            return {
                text: "Out of Stock",
                className: "stock-out"
            };
        }

        if (stock <= 4) {
            return {
                text: "Low Stock",
                className: "stock-low"
            };
        }

        return {
            text: "In Stock",
            className: "stock-available"
        };
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    // =====================================
    // LOAD PRODUCTS FROM DJANGO
    // =====================================

    async function loadProducts() {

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
                throw new Error(data.message || "Unable to load products.");
            }

            products = data.products || [];

            updateSummary();
            displayProducts();
            renderInventoryTable();

        } catch (error) {

            console.error("Load products error:", error);

            if (grid) {
                grid.innerHTML = `
                    <p class="edit-page-note">
                        Unable to load products. Please refresh the page.
                    </p>
                `;
            }
        }
    }

    // =====================================
    // UPDATE SUMMARY
    // =====================================

    function updateSummary() {

        if (totalProducts) {
            totalProducts.textContent = products.length;
        }

        if (publishedProducts) {
            publishedProducts.textContent =
                products.filter(p => p.status === "approved").length;
        }

        if (draftProducts) {
            draftProducts.textContent =
                products.filter(p => p.status === "draft").length;
        }
    }

    // =====================================
    // UPDATE STOCK
    // =====================================

    async function updateStock(product, input, button) {

        const quantity = Number(input.value);

        if (!Number.isInteger(quantity) || quantity < 0) {
            alert("Please enter a valid stock quantity.");
            return;
        }

        button.disabled = true;

        try {

            const formData = new FormData();
            formData.append("stock_quantity", quantity);

            await postRequest(
                `/store/seller/products/${product.id}/stock/`,
                formData
            );

            alert("Stock updated successfully!");

            await loadProducts();

        } catch (error) {

            alert(error.message);
            console.error("Stock update error:", error);

        } finally {
            button.disabled = false;
        }
    }

    // =====================================
    // DELETE PRODUCT
    // =====================================

    async function deleteProduct(product) {

        const confirmed = confirm(
            `Are you sure you want to delete "${product.name}"?`
        );

        if (!confirmed) return;

        try {

            await postRequest(
                `/store/seller/products/${product.id}/delete/`
            );

            alert("Product deleted successfully!");

            await loadProducts();

        } catch (error) {

            alert(error.message);
            console.error("Delete product error:", error);

        }
    }

    // =====================================
    // UPDATE MAKING STATUS
    // =====================================

    async function updateMakingStatus(productId, newStatus, select) {

        select.disabled = true;

        try {

            const formData = new FormData();
            formData.append("making_status", newStatus);

            await postRequest(
                `/store/seller/products/${productId}/making-status/`,
                formData
            );

            const product = products.find(
                p => String(p.id) === String(productId)
            );

            if (product) {
                product.making_status = newStatus;
            }

            alert("Making status updated successfully!");

        } catch (error) {

            alert(error.message);
            console.error("Making status error:", error);

            await loadProducts();

        } finally {
            select.disabled = false;
        }
    }

    // =====================================
    // TOGGLE ACTIVE / INACTIVE
    // =====================================

    async function toggleProductStatus(product) {

        try {

            const data = await postRequest(
                `/store/seller/products/${product.id}/toggle-status/`
            );

            product.is_active = data.is_active;

            await loadProducts();

            alert(
                product.is_active
                    ? "Product activated successfully!"
                    : "Product deactivated successfully!"
            );

        } catch (error) {

            alert(error.message);
            console.error("Toggle status error:", error);

        }
    }

    // =====================================
    // DISPLAY PRODUCTS
    // =====================================

    function displayProducts() {

        if (!grid || !emptyState) return;

        grid.innerHTML = "";

        const search = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        const category = categoryFilter
            ? categoryFilter.value
            : "all";

        const status = statusFilter
            ? statusFilter.value
            : "all";

        const filteredProducts = products.filter(product => {

            const matchesSearch =
                (product.name || "").toLowerCase().includes(search);

            const matchesCategory =
                category === "all" || product.category === category;

            const matchesStatus =
                status === "all" ||
                (status === "published" && product.status === "approved") ||
                status === product.status;

            return matchesSearch && matchesCategory && matchesStatus;
        });

        emptyState.hidden = filteredProducts.length > 0;
        grid.style.display = filteredProducts.length ? "grid" : "none";

        filteredProducts.forEach(product => {

            const card = document.createElement("article");
            card.className = "manage-product-card";

            // PRODUCT IMAGE

            const imageContainer = document.createElement("div");
            imageContainer.className = "manage-product-image";

            const imageUrl = product.images?.[0];

            if (imageUrl) {

                const img = document.createElement("img");
                img.src = imageUrl;
                img.alt = product.name || "Product";

                img.addEventListener("error", () => {
                    imageContainer.textContent =
                        "Product photo unavailable";
                });

                imageContainer.appendChild(img);

            } else {
                imageContainer.textContent = "Product photo";
            }

            // PRODUCT INFORMATION

            const info = document.createElement("div");
            info.className = "manage-product-info";

            const name = document.createElement("h3");
            name.textContent = product.name || "Untitled Product";

            const categoryText = document.createElement("p");
            categoryText.className = "manage-product-category";
            categoryText.textContent =
                product.category || "Uncategorised";

            const price = document.createElement("p");
            price.className = "manage-product-price";
            price.textContent =
                "₹" + Number(product.selling_price || 0)
                    .toLocaleString("en-IN");

            // PUBLICATION STATUS

            const meta = document.createElement("div");
            meta.className = "manage-product-meta";

            const publicationStatus = document.createElement("span");
            publicationStatus.className =
                "product-status status-" + product.status;

            publicationStatus.textContent =
                getDisplayStatus(product.status);

            meta.appendChild(publicationStatus);

            // STOCK STATUS

            const stockStatus = getStockStatus(product.stock_quantity);

            const stockBadge = document.createElement("span");
            stockBadge.className =
                "stock-status " + stockStatus.className;

            stockBadge.textContent = stockStatus.text;

            meta.appendChild(stockBadge);

            // STOCK EDITOR

            const stockEditor = document.createElement("div");
            stockEditor.className = "stock-editor";

            const stockLabel = document.createElement("label");
            stockLabel.textContent = "Stock Quantity";

            const stockInput = document.createElement("input");
            stockInput.type = "number";
            stockInput.min = "0";
            stockInput.step = "1";
            stockInput.value = Number(product.stock_quantity) || 0;
            stockInput.className = "stock-input";

            const saveStockButton = document.createElement("button");
            saveStockButton.type = "button";
            saveStockButton.className = "save-stock-btn";
            saveStockButton.textContent = "Update Stock";

            saveStockButton.addEventListener("click", () => {
                updateStock(product, stockInput, saveStockButton);
            });

            stockEditor.appendChild(stockLabel);
            stockEditor.appendChild(stockInput);
            stockEditor.appendChild(saveStockButton);

            // ACTIVE / INACTIVE STATUS

            const activeSection = document.createElement("div");
            activeSection.className = "active-section";

            const activeLabel = document.createElement("span");

            activeLabel.className = product.is_active
                ? "active-label"
                : "inactive-label";

            activeLabel.textContent = product.is_active
                ? "Active"
                : "Inactive";

            const toggleButton = document.createElement("button");

            toggleButton.type = "button";
            toggleButton.className = "toggle-status-btn";

            toggleButton.textContent = product.is_active
                ? "Deactivate"
                : "Activate";

            toggleButton.addEventListener("click", () => {
                toggleProductStatus(product);
            });

            activeSection.appendChild(activeLabel);
            activeSection.appendChild(toggleButton);

            // APPEND INFORMATION

            info.appendChild(name);
            info.appendChild(categoryText);
            info.appendChild(price);
            info.appendChild(meta);
            info.appendChild(stockEditor);
            info.appendChild(activeSection);

            // ACTION BUTTONS

            const actions = document.createElement("div");
            actions.className = "manage-product-actions";

            const editButton = document.createElement("button");

            editButton.type = "button";
            editButton.className = "edit-btn";
            editButton.textContent = "Edit Product";

            editButton.addEventListener("click", () => {
                window.location.href =
                    "edit_product.html?id=" +
                    encodeURIComponent(product.id);
            });

            const removeButton = document.createElement("button");

            removeButton.type = "button";
            removeButton.className = "remove-btn";
            removeButton.textContent = "Remove";

            removeButton.addEventListener("click", () => {
                deleteProduct(product);
            });

            if (mode === "edit") {
                actions.appendChild(editButton);
            } else if (mode === "remove") {
                actions.appendChild(removeButton);
            } else {
                actions.appendChild(editButton);
                actions.appendChild(removeButton);
            }

            card.appendChild(imageContainer);
            card.appendChild(info);
            card.appendChild(actions);

            grid.appendChild(card);
        });
    }

    // =====================================
    // INVENTORY TABLE
    // =====================================

    function renderInventoryTable() {

        if (!tableBody) return;

        if (products.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="inventory-empty">
                        No products added yet.
                    </td>
                </tr>
            `;

            return;
        }

        tableBody.innerHTML = products.map(product => {

            const stock = Number(product.stock_quantity) || 0;

            let stockStatus = "In Stock";
            let stockClass = "inventory-in-stock";

            if (stock === 0) {
                stockStatus = "Out of Stock";
                stockClass = "inventory-out-stock";
            } else if (stock <= 4) {
                stockStatus = "Low Stock";
                stockClass = "inventory-low-stock";
            }

            const makingStatus =
                product.making_status || "not_started";

            return `
                <tr>

                    <td>
                        <span class="inventory-product-name">
                            ${escapeHTML(product.name)}
                        </span>

                        <span class="inventory-product-sku">
                            SKU: ${escapeHTML(product.sku || "Not assigned")}
                        </span>
                    </td>

                    <td>
                        ₹${Number(product.selling_price || 0)
                            .toLocaleString("en-IN")}
                    </td>

                    <td>${stock}</td>

                    <td>
                        <span class="inventory-stock-badge ${stockClass}">
                            ${stockStatus}
                        </span>
                    </td>

                    <td>
                        <select
                            class="making-status-select"
                            data-product-id="${product.id}"
                            aria-label="Making status"
                        >
                            <option value="not_started"
                                ${makingStatus === "not_started" ? "selected" : ""}>
                                Not Started
                            </option>

                            <option value="in_production"
                                ${makingStatus === "in_production" ? "selected" : ""}>
                                In Production
                            </option>

                            <option value="ready"
                                ${makingStatus === "ready" ? "selected" : ""}>
                                Ready
                            </option>
                        </select>
                    </td>

                    <td>
                        <button
                            type="button"
                            class="inventory-action-btn"
                            data-product-id="${product.id}"
                        >
                            Edit
                        </button>
                    </td>

                </tr>
            `;

        }).join("");

        // MAKING STATUS CHANGE

        tableBody.querySelectorAll(".making-status-select")
            .forEach(select => {

                select.addEventListener("change", () => {

                    updateMakingStatus(
                        select.dataset.productId,
                        select.value,
                        select
                    );

                });

            });

        // EDIT BUTTON

        tableBody.querySelectorAll(".inventory-action-btn")
            .forEach(button => {

                button.addEventListener("click", () => {

                    window.location.href =
                        "edit_product.html?id=" +
                        encodeURIComponent(button.dataset.productId);

                });

            });
    }

    // =====================================
    // FILTER EVENTS
    // =====================================

    if (searchInput) {
        searchInput.addEventListener("input", displayProducts);
    }

    if (categoryFilter) {
        categoryFilter.addEventListener("change", displayProducts);
    }

    if (statusFilter) {
        statusFilter.addEventListener("change", displayProducts);
    }

    // =====================================
    // INITIALIZE
    // =====================================

    await loadProducts();

});
