
/* =====================================================
   STARTUPSAKHI — MANAGE ORDERS JS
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

    if (!orderTableBody) {
        console.error("Order table not found!");
        return;
    }

    /* ---------------------------------
       SAFE HTML
    --------------------------------- */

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


    /* ---------------------------------
       UPDATE ORDER STATISTICS
    --------------------------------- */

    function updateStatistics() {

        const rows = Array.from(
            orderTableBody.querySelectorAll("tr[data-status]")
        );

        let total = rows.length;
        let pending = 0;
        let shipped = 0;
        let delivered = 0;

        rows.forEach(row => {

            const status = row.dataset.status;

            if (status === "pending") pending++;
            if (status === "shipped") shipped++;
            if (status === "delivered") delivered++;

        });

        totalOrders.textContent = total;
        pendingOrders.textContent = pending;
        shippedOrders.textContent = shipped;
        deliveredOrders.textContent = delivered;
    }


    /* ---------------------------------
       UPDATE ORDER STATUS BADGE
    --------------------------------- */

    function updateStatusBadge(row) {

        const statusBadge = row.querySelector(".order-status");

        if (!statusBadge) return;

        const status = row.dataset.status;

        statusBadge.className = "order-status " + status;

        statusBadge.textContent =
            status.charAt(0).toUpperCase() + status.slice(1);
    }


    /* ---------------------------------
       UPDATE ORDER ACTION BUTTONS
    --------------------------------- */

    function updateOrderActions(row) {

        const status = row.dataset.status;
        const actionsCell = row.querySelector(".order-actions");

        if (!actionsCell) return;

        let buttons = `
            <button class="order-action-btn view-btn" data-action="view">
                View
            </button>
        `;

        if (status === "pending") {

            buttons += `
                <button class="order-action-btn confirm-btn" data-action="confirm">
                    Confirm
                </button>
            `;

        }

        else if (status === "confirmed") {

            buttons += `
                <button class="order-action-btn ship-btn" data-action="ship">
                    Ship
                </button>
            `;

        }

        else if (status === "shipped") {

            buttons += `
                <button class="order-action-btn deliver-btn" data-action="deliver">
                    Deliver
                </button>
            `;

        }

        actionsCell.innerHTML = buttons;
    }


    /* ---------------------------------
       FILTER ORDERS
    --------------------------------- */

    function filterOrders() {

        const searchText = orderSearch.value.toLowerCase().trim();
        const selectedStatus = orderStatusFilter.value;

        const rows = Array.from(
            orderTableBody.querySelectorAll("tr[data-status]")
        );

        let visibleCount = 0;

        rows.forEach(row => {

            const orderId = row.dataset.orderId || "";
            const customer = row.dataset.customer || "";
            const product = row.dataset.product || "";

            const searchableText =
                `${orderId} ${customer} ${product}`.toLowerCase();

            const matchesSearch = searchableText.includes(searchText);

            const matchesStatus =
                selectedStatus === "all" ||
                row.dataset.status === selectedStatus;

            const shouldShow = matchesSearch && matchesStatus;

            row.hidden = !shouldShow;

            const detailRow = row.nextElementSibling;

            if (
                detailRow &&
                detailRow.classList.contains("order-detail-row")
            ) {
                detailRow.hidden = !shouldShow;
            }

            if (shouldShow) visibleCount++;

        });

        orderEmptyMessage.hidden = visibleCount !== 0;
    }


    /* ---------------------------------
       CLOSE ORDER DETAILS
    --------------------------------- */

    function closeOrderDetails() {

        orderTableBody
            .querySelectorAll(".order-detail-row")
            .forEach(row => row.remove());

    }


    /* ---------------------------------
       VIEW ORDER DETAILS
    --------------------------------- */

    function showOrderDetails(row) {

        const existingDetail = row.nextElementSibling;

        if (
            existingDetail &&
            existingDetail.classList.contains("order-detail-row")
        ) {
            existingDetail.remove();
            return;
        }

        closeOrderDetails();

        const orderId = escapeHTML(row.dataset.orderId);
        const customer = escapeHTML(row.dataset.customer);
        const email = escapeHTML(row.dataset.email);
        const phone = escapeHTML(row.dataset.phone);
        const product = escapeHTML(row.dataset.product);
        const quantity = escapeHTML(row.dataset.quantity);
        const amount = escapeHTML(row.dataset.amount);
        const payment = escapeHTML(row.dataset.payment);
        const address = escapeHTML(row.dataset.address);
        const date = escapeHTML(row.dataset.date);
        const status = escapeHTML(row.dataset.status);

        const detailRow = document.createElement("tr");

        detailRow.className = "order-detail-row";

        detailRow.innerHTML = `
            <td colspan="8">

                <div class="order-detail-content">

                    <h3>Order Details — ${orderId}</h3>

                    <div class="order-detail-grid">

                        <div class="order-detail-item">
                            <span>Order ID</span>
                            <strong>${orderId}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Customer Name</span>
                            <strong>${customer}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Email Address</span>
                            <strong>${email}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Phone Number</span>
                            <strong>${phone}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Product</span>
                            <strong>${product}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Quantity</span>
                            <strong>${quantity}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Total Amount</span>
                            <strong>₹${amount}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Payment Method</span>
                            <strong>${payment}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Delivery Address</span>
                            <strong>${address}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Order Date</span>
                            <strong>${date}</strong>
                        </div>

                        <div class="order-detail-item">
                            <span>Current Status</span>
                            <strong>${status}</strong>
                        </div>

                    </div>

                </div>

            </td>
        `;

        row.after(detailRow);
    }


    /* ---------------------------------
       UPDATE ORDER STATUS
    --------------------------------- */

    function changeOrderStatus(row, newStatus, message) {

        const orderId = row.dataset.orderId;

        const confirmAction = confirm(
            `Are you sure you want to update ${orderId} to ${newStatus}?`
        );

        if (!confirmAction) return;

        row.dataset.status = newStatus;

        updateStatusBadge(row);
        updateOrderActions(row);

        closeOrderDetails();
        updateStatistics();
        filterOrders();

        alert(message);
    }


    /* ---------------------------------
       CONFIRM ORDER
    --------------------------------- */

    function confirmOrder(row) {

        changeOrderStatus(
            row,
            "confirmed",
            "Order confirmed successfully!"
        );

    }


    /* ---------------------------------
       SHIP ORDER
    --------------------------------- */

    function shipOrder(row) {

        changeOrderStatus(
            row,
            "shipped",
            "Order marked as shipped successfully!"
        );

    }


    /* ---------------------------------
       MARK ORDER DELIVERED
    --------------------------------- */

    function deliverOrder(row) {

        changeOrderStatus(
            row,
            "delivered",
            "Order marked as delivered successfully!"
        );

    }


    /* ---------------------------------
       BUTTON CLICK EVENTS
    --------------------------------- */

    orderTableBody.addEventListener("click", function (event) {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const row = button.closest("tr[data-status]");

        if (!row) return;

        const action = button.dataset.action;

        if (action === "view") {
            showOrderDetails(row);
        }

        else if (action === "confirm") {
            confirmOrder(row);
        }

        else if (action === "ship") {
            shipOrder(row);
        }

        else if (action === "deliver") {
            deliverOrder(row);
        }

    });


    /* ---------------------------------
       SEARCH EVENT
    --------------------------------- */

    orderSearch.addEventListener("input", function () {
        closeOrderDetails();
        filterOrders();
    });


    /* ---------------------------------
       FILTER EVENT
    --------------------------------- */

    orderStatusFilter.addEventListener("change", function () {
        closeOrderDetails();
        filterOrders();
    });


    /* ---------------------------------
       INITIAL LOAD
    --------------------------------- */

    updateStatistics();
    filterOrders();

});
