
/* =====================================================
   STARTUPSAKHI — SELLER ORDER MANAGEMENT
   Django Backend Connected
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTS
    const ordersTableBody = document.getElementById("ordersTableBody");
    const searchInput = document.getElementById("orderSearch");
    const sortSelect = document.getElementById("orderSort");
    const filterTabs = document.getElementById("orderFilterTabs");
    const noOrdersMessage = document.getElementById("noOrdersMessage");

    if (!ordersTableBody) return;

    let orders = [];
    let activeStatus = "all";

    // MOBILE SIDEBAR
    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("dashboardSidebar");

    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", () => {
            sidebar.classList.toggle("show");
        });
    }

    // PRODUCTS SUBMENU
    const productsMenuToggle = document.getElementById("productsMenuToggle");
    const productsSubmenu = document.getElementById("productsSubmenu");

    if (productsMenuToggle && productsSubmenu) {
        productsMenuToggle.addEventListener("click", () => {
            const navGroup = productsMenuToggle.closest(".nav-group");

            if (!navGroup) return;

            navGroup.classList.toggle("open");

            productsMenuToggle.setAttribute(
                "aria-expanded",
                String(navGroup.classList.contains("open"))
            );
        });
    }

    // CURRENT DATE
    const currentDate = document.getElementById("currentDate");

    if (currentDate) {
        currentDate.textContent = new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    // SAFE HTML
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    // CSRF TOKEN
    function getCookie(name) {
        const cookies = document.cookie ? document.cookie.split(";") : [];

        for (let cookie of cookies) {
            cookie = cookie.trim();

            if (cookie.startsWith(name + "=")) {
                return decodeURIComponent(cookie.substring(name.length + 1));
            }
        }

        return "";
    }

    // UPDATE SUMMARY CARDS
    function updateOrderStats() {
        const total = orders.length;

        const newCount = orders.filter(
            order => order.status === "New"
        ).length;

        const inProgress = orders.filter(order =>
            ["Accepted", "Processing", "Ready to Ship", "Shipped"]
                .includes(order.status)
        ).length;

        const completed = orders.filter(
            order => order.status === "Delivered"
        ).length;

        const totalElement = document.getElementById("totalOrders");
        const newElement = document.getElementById("newOrders");
        const processingElement = document.getElementById("processingOrders");
        const completedElement = document.getElementById("completedOrders");

        if (totalElement) totalElement.textContent = total;
        if (newElement) newElement.textContent = newCount;
        if (processingElement) processingElement.textContent = inProgress;
        if (completedElement) completedElement.textContent = completed;
    }

    // RENDER ORDERS
    function renderOrders() {
        ordersTableBody.innerHTML = "";

        if (orders.length === 0) {
            ordersTableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align:center;">
                        No orders available yet.
                    </td>
                </tr>
            `;

            if (noOrdersMessage) noOrdersMessage.style.display = "none";

            const count = document.getElementById("visibleOrderCount");
            if (count) count.textContent = "0";

            updateOrderStats();
            return;
        }

        orders.forEach(order => {
            const row = document.createElement("tr");

            row.dataset.status = order.status;
            row.dataset.date = order.order_date;
            row.dataset.amount = order.amount;

            const statusClass = order.status.toLowerCase().replace(/\s+/g, "-");

            row.innerHTML = `
                <td>
                    <strong>${escapeHTML(order.order_number)}</strong>
                </td>

                <td>
                    <div class="customer-info">
                        <span class="customer-avatar">
                            ${escapeHTML(order.customer_initial)}
                        </span>
                        <span>${escapeHTML(order.customer)}</span>
                    </div>
                </td>

                <td>${escapeHTML(order.product)}</td>

                <td>${escapeHTML(order.display_date)}</td>

                <td>₹${Number(order.amount).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                })}</td>

                <td>
                    <span class="order-status ${escapeHTML(statusClass)}">
                        ${escapeHTML(order.status)}
                    </span>
                </td>

                <td>
                    <a href="view_order.html?id=${encodeURIComponent(order.id)}">
                        View Order →
                    </a>
                </td>
            `;

            ordersTableBody.appendChild(row);
        });

        updateOrderStats();
        filterOrders();
    }

    // SEARCH, FILTER AND SORT
    function filterOrders() {
        const searchText = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        let visibleOrders = orders.filter(order => {

            const searchableText = [
                order.order_number,
                order.customer,
                order.product,
                order.status
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(searchText);

            const matchesStatus =
                activeStatus === "all" || order.status === activeStatus;

            return matchesSearch && matchesStatus;
        });

        const sortValue = sortSelect ? sortSelect.value : "newest";

        visibleOrders.sort((a, b) => {
            if (sortValue === "newest") {
                return new Date(b.order_date) - new Date(a.order_date);
            }

            if (sortValue === "oldest") {
                return new Date(a.order_date) - new Date(b.order_date);
            }

            if (sortValue === "highest") {
                return Number(b.amount) - Number(a.amount);
            }

            if (sortValue === "lowest") {
                return Number(a.amount) - Number(b.amount);
            }

            return 0;
        });

        ordersTableBody.innerHTML = "";

        visibleOrders.forEach(order => {
            const row = document.createElement("tr");

            row.dataset.status = order.status;
            row.dataset.date = order.order_date;
            row.dataset.amount = order.amount;

            const statusClass = order.status.toLowerCase().replace(/\s+/g, "-");

            row.innerHTML = `
                <td><strong>${escapeHTML(order.order_number)}</strong></td>

                <td>
                    <div class="customer-info">
                        <span class="customer-avatar">
                            ${escapeHTML(order.customer_initial)}
                        </span>
                        <span>${escapeHTML(order.customer)}</span>
                    </div>
                </td>

                <td>${escapeHTML(order.product)}</td>
                <td>${escapeHTML(order.display_date)}</td>

                <td>₹${Number(order.amount).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                })}</td>

                <td>
                    <span class="order-status ${escapeHTML(statusClass)}">
                        ${escapeHTML(order.status)}
                    </span>
                </td>

                <td>
                    <a href="view_order.html?id=${encodeURIComponent(order.id)}">
                        View Order →
                    </a>
                </td>
            `;

            ordersTableBody.appendChild(row);
        });

        const count = document.getElementById("visibleOrderCount");

        if (count) {
            count.textContent = visibleOrders.length;
        }

        if (noOrdersMessage) {
            noOrdersMessage.style.display =
                visibleOrders.length === 0 ? "block" : "none";
        }
    }

    // LOAD ORDERS FROM DJANGO
    async function loadSellerOrders() {
        try {
            ordersTableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align:center;">
                        Loading orders...
                    </td>
                </tr>
            `;

            const response = await fetch("/store/seller/orders/get/", {
                method: "GET",
                credentials: "same-origin"
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load orders.");
            }

            orders = Array.isArray(data.orders) ? data.orders : [];

            renderOrders();

        } catch (error) {
            console.error("Seller orders error:", error);

            ordersTableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align:center;">
                        Unable to load orders. Please refresh the page.
                    </td>
                </tr>
            `;

            updateOrderStats();

            const count = document.getElementById("visibleOrderCount");
            if (count) count.textContent = "0";
        }
    }

    // SEARCH EVENT
    if (searchInput) {
        searchInput.addEventListener("input", filterOrders);
    }

    // SORT EVENT
    if (sortSelect) {
        sortSelect.addEventListener("change", filterOrders);
    }

    // STATUS FILTER EVENTS
    if (filterTabs) {
        filterTabs.addEventListener("click", event => {
            const button = event.target.closest(".order-filter");

            if (!button) return;

            activeStatus = button.dataset.status;

            document.querySelectorAll(".order-filter").forEach(tab => {
                tab.classList.remove("active");
            });

            button.classList.add("active");

            filterOrders();
        });
    }

    // INITIALIZE
    loadSellerOrders();

});
