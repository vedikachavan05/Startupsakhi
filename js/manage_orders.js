
/* =====================================================
   STARTUPSAKHI — MANAGE ORDERS JS
   Django Backend Connected
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const orderTableBody = document.getElementById("orderTableBody");
    const orderSearch = document.getElementById("orderSearch");
    const orderStatusFilter = document.getElementById("orderStatusFilter");
    const orderEmptyMessage = document.getElementById("orderEmptyMessage");

    const totalOrders = document.getElementById("totalOrders");
    const pendingOrders = document.getElementById("pendingOrders");
    const shippedOrders = document.getElementById("shippedOrders");
    const deliveredOrders = document.getElementById("deliveredOrders");

    if (!orderTableBody) return;

    let orders = [];

    /* ---------------------------------
       CSRF TOKEN
    --------------------------------- */

    function getCSRFToken() {
        const cookie = document.cookie
            .split("; ")
            .find(row => row.startsWith("csrftoken="));

        return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
    }

    /* ---------------------------------
       SAFE HTML
    --------------------------------- */

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    /* ---------------------------------
       STATUS HELPERS
    --------------------------------- */

    function statusClass(status) {
        return String(status).toLowerCase().replace(/\s+/g, "-");
    }

    function statusLabel(status) {
        return status === "New" ? "New" : status;
    }

    /* ---------------------------------
       LOAD ORDERS
    --------------------------------- */

    async function loadOrders() {

        try {

            const response = await fetch("/store/admin/orders/", {
                credentials: "same-origin"
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load orders.");
            }

            orders = data.orders || [];

            renderOrders();
            updateStatistics();

        } catch (error) {

            console.error("Order loading error:", error);

            orderTableBody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align:center;padding:25px;">
                        Unable to load orders. Please refresh the page.
                    </td>
                </tr>
            `;

        }
    }

    /* ---------------------------------
       UPDATE STATISTICS
    --------------------------------- */

    function updateStatistics() {

        if (totalOrders) {
            totalOrders.textContent = orders.length;
        }

        if (pendingOrders) {
            pendingOrders.textContent =
                orders.filter(order => order.status === "New").length;
        }

        if (shippedOrders) {
            shippedOrders.textContent =
                orders.filter(order => order.status === "Shipped").length;
        }

        if (deliveredOrders) {
            deliveredOrders.textContent =
                orders.filter(order => order.status === "Delivered").length;
        }
    }

    /* ---------------------------------
       ORDER ACTION BUTTONS
    --------------------------------- */

    function getOrderActions(order) {

        let buttons = `
            <button class="order-action-btn view-btn" data-action="view">
                View
            </button>
        `;

        if (order.status === "New") {
            buttons += `
                <button class="order-action-btn confirm-btn" data-action="confirm">
                    Confirm
                </button>
            `;
        }

        else if (order.status === "Accepted") {
            buttons += `
                <button class="order-action-btn ship-btn" data-action="ship">
                    Ship
                </button>
            `;
        }

        else if (
            order.status === "Processing" ||
            order.status === "Ready to Ship"
        ) {
            buttons += `
                <button class="order-action-btn ship-btn" data-action="ship">
                    Ship
                </button>
            `;
        }

        else if (order.status === "Shipped") {
            buttons += `
                <button class="order-action-btn deliver-btn" data-action="deliver">
                    Deliver
                </button>
            `;
        }

        return buttons;
    }

    /* ---------------------------------
       RENDER ORDERS
    --------------------------------- */

    function renderOrders() {

        const searchText = orderSearch.value.toLowerCase().trim();
        const selectedStatus = orderStatusFilter.value;

        const filteredOrders = orders.filter(order => {

            const searchableText = [
                order.order_number,
                order.customer_name,
                order.customer_email,
                order.product_names
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(searchText);

            const matchesStatus =
                selectedStatus === "all" ||
                statusClass(order.status) === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        orderTableBody.innerHTML = "";

        if (filteredOrders.length === 0) {

            orderEmptyMessage.hidden = false;
            return;

        }

        orderEmptyMessage.hidden = true;

        filteredOrders.forEach(order => {

            const row = document.createElement("tr");

            row.dataset.orderId = order.id;
            row.dataset.status = statusClass(order.status);
            row.dataset.customer = order.customer_name;
            row.dataset.product = order.product_names;

            row.innerHTML = `
                <td>${escapeHTML(order.order_number)}</td>

                <td>${escapeHTML(order.customer_name)}</td>

                <td>${escapeHTML(order.product_names)}</td>

                <td>${escapeHTML(order.quantity)}</td>

                <td>₹${escapeHTML(order.amount)}</td>

                <td>
                    <span class="order-status ${escapeHTML(statusClass(order.status))}">
                        ${escapeHTML(statusLabel(order.status))}
                    </span>
                </td>

                <td>${escapeHTML(order.order_date)}</td>

                <td class="order-actions">
                    ${getOrderActions(order)}
                </td>
            `;

            orderTableBody.appendChild(row);

        });
    }

    /* ---------------------------------
       VIEW ORDER DETAILS
    --------------------------------- */

    function showOrderDetails(order) {

        const existingDetail = orderTableBody.querySelector(
            `.order-detail-row[data-detail-id="${order.id}"]`
        );

        if (existingDetail) {
            existingDetail.remove();
            return;
        }

        orderTableBody
            .querySelectorAll(".order-detail-row")
            .forEach(row => row.remove());

        const row = Array.from(orderTableBody.querySelectorAll("tr"))
            .find(item => Number(item.dataset.orderId) === order.id);

        if (!row) return;

        const detailRow = document.createElement("tr");
        detailRow.className = "order-detail-row";
        detailRow.dataset.detailId = order.id;

        detailRow.innerHTML = `
            <td colspan="8">

                <div class="order-detail-content">

                    <h3>Order Details — ${escapeHTML(order.order_number)}</h3>

                    <div class="order-detail-grid">

                        <div class="order-detail-item">
                            <span>Customer Name</span>
                            <strong>${escapeHTML(order.customer_name)}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Email Address</span>
                            <strong>${escapeHTML(order.customer_email)}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Phone Number</span>
                            <strong>${escapeHTML(order.customer_phone || "Not provided")}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Products</span>
                            <strong>${escapeHTML(order.product_names)}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Quantity</span>
                            <strong>${escapeHTML(order.quantity)}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Total Amount</span>
                            <strong>₹${escapeHTML(order.amount)}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Payment Method</span>
                            <strong>${escapeHTML(order.payment_method)}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Payment Status</span>
                            <strong>${escapeHTML(order.payment_status)}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Delivery Address</span>
                            <strong>${escapeHTML(order.shipping_address)}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Order Date</span>
                            <strong>${escapeHTML(order.order_datetime)}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Current Status</span>
                            <strong>${escapeHTML(order.status)}</strong>
                        </div>

                    </div>

                </div>

            </td>
        `;

        row.after(detailRow);
    }

    /* ---------------------------------
       UPDATE ORDER STATUS IN DATABASE
    --------------------------------- */

    async function changeOrderStatus(order, newStatus) {

        const confirmed = confirm(
            `Are you sure you want to update ${order.order_number} to ${newStatus}?`
        );

        if (!confirmed) return;

        try {

            const response = await fetch(
                `/store/admin/orders/${order.id}/status/`,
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

            alert("Order status updated successfully!");

            await loadOrders();

        } catch (error) {

            console.error("Order status update error:", error);

            alert(error.message || "Unable to update order status.");

        }
    }

    /* ---------------------------------
       BUTTON CLICK EVENTS
    --------------------------------- */

    orderTableBody.addEventListener("click", function (event) {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const row = button.closest("tr[data-order-id]");

        if (!row) return;

        const order = orders.find(
            item => item.id === Number(row.dataset.orderId)
        );

        if (!order) return;

        const action = button.dataset.action;

        if (action === "view") {
            showOrderDetails(order);
        }

        else if (action === "confirm") {
            changeOrderStatus(order, "Accepted");
        }

        else if (action === "ship") {
            changeOrderStatus(order, "Shipped");
        }

        else if (action === "deliver") {
            changeOrderStatus(order, "Delivered");
        }

    });

    /* ---------------------------------
       SEARCH AND FILTER
    --------------------------------- */

    orderSearch.addEventListener("input", renderOrders);

    orderStatusFilter.addEventListener("change", renderOrders);

    /* ---------------------------------
       INITIAL LOAD
    --------------------------------- */

    loadOrders();

});
