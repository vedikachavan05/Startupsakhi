
/* =====================================
   STARTUPSAKHI — MY ORDERS
   DJANGO BACKEND INTEGRATION
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "/store/customer/orders/get/";
    const ordersList = document.getElementById("ordersList");
    const emptyState = document.getElementById("emptyState");
    const orderTabs = document.getElementById("orderTabs");

    let allOrders = [];
    let currentFilter = "all";

    // =====================================
    // FORMAT PRICE
    // =====================================

    function formatPrice(price) {
        return "₹" + Number(price || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    // =====================================
    // FORMAT DATE
    // =====================================

    function formatDate(date) {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    // =====================================
    // STATUS CLASS
    // =====================================

    function getStatusClass(status) {
        return String(status || "")
            .toLowerCase()
            .replace(/\s+/g, "-");
    }

    // =====================================
    // FILTER ORDERS
    // =====================================

    function getFilteredOrders() {

        if (currentFilter === "all") {
            return allOrders;
        }

        return allOrders.filter(order => {

            const status = String(order.status || "").toLowerCase();

            if (currentFilter === "processing") {
                return [
                    "new",
                    "accepted",
                    "processing",
                    "ready to ship"
                ].includes(status);
            }

            return status === currentFilter;
        });
    }

    // =====================================
    // RENDER ORDERS
    // =====================================

    function renderOrders() {

        ordersList.innerHTML = "";

        const filteredOrders = getFilteredOrders();

        if (filteredOrders.length === 0) {

            ordersList.hidden = true;
            emptyState.hidden = false;

            const heading = emptyState.querySelector("h3");
            const description = emptyState.querySelector("p");
            const link = emptyState.querySelector("a");

            heading.textContent = allOrders.length
                ? "No matching orders"
                : "No orders yet";

            description.textContent = allOrders.length
                ? "There are no orders in this category."
                : "When you place an order, it will show up here so you can track it.";

            if (link) {
                link.hidden = allOrders.length > 0;
            }

            return;
        }

        emptyState.hidden = true;
        ordersList.hidden = false;

        filteredOrders.forEach(order => {

            const card = document.createElement("article");
            card.className = "order-card";

            // =================================
            // ORDER HEADER
            // =================================

            const header = document.createElement("div");
            header.className = "order-card-header";

            const info = document.createElement("div");
            info.className = "order-info";

            const orderNumberBox = document.createElement("div");

            const orderLabel = document.createElement("small");
            orderLabel.textContent = "ORDER NUMBER";

            const orderNumber = document.createElement("strong");
            orderNumber.textContent = order.order_number;

            orderNumberBox.append(orderLabel, orderNumber);

            const dateBox = document.createElement("div");

            const dateLabel = document.createElement("small");
            dateLabel.textContent = "ORDER DATE";

            const dateValue = document.createElement("strong");
            dateValue.textContent = formatDate(order.created_at);

            dateBox.append(dateLabel, dateValue);

            info.append(orderNumberBox, dateBox);

            const status = document.createElement("span");
            status.className =
                "order-status " + getStatusClass(order.status);

            status.textContent = order.status;

            header.append(info, status);
            card.appendChild(header);

            // =================================
            // ORDER BODY
            // =================================

            const body = document.createElement("div");
            body.className = "order-card-body";

            const products = document.createElement("div");
            products.className = "order-products";

            (order.items || []).forEach(item => {

                const product = document.createElement("div");
                product.className = "order-product";

                const image = document.createElement("img");

                image.src = item.image ||
                    "../../assets/customer_home/logo/arcticons_lotus.png";

                image.alt = item.name || "Product";

                image.onerror = function () {
                    this.onerror = null;
                    this.src =
                        "../../assets/customer_home/logo/arcticons_lotus.png";
                };

                const details = document.createElement("div");
                details.className = "order-product-details";

                const name = document.createElement("h4");
                name.textContent = item.name;

                const quantity = document.createElement("p");
                quantity.textContent = "Quantity: " + item.quantity;

                details.append(name, quantity);

                const price = document.createElement("strong");
                price.className = "order-product-price";
                price.textContent = formatPrice(item.subtotal);

                product.append(image, details, price);

                products.appendChild(product);
            });

            body.appendChild(products);
            card.appendChild(body);

            // =================================
            // ORDER FOOTER
            // =================================

            const footer = document.createElement("div");
            footer.className = "order-card-footer";

            const totalBox = document.createElement("div");
            totalBox.className = "order-total";

            const totalLabel = document.createElement("small");
            totalLabel.textContent = "ORDER TOTAL";

            const totalValue = document.createElement("strong");
            totalValue.textContent = formatPrice(order.total_amount);

            totalBox.append(totalLabel, totalValue);

            const payment = document.createElement("span");
            payment.textContent =
                "COD · " + order.payment_status;

            // =================================
            // TRACK ORDER BUTTON
            // =================================

            const buttonContainer = document.createElement("div");
            buttonContainer.className = "track-button-container";

            const trackButton = document.createElement("a");

            trackButton.href =
                "order_tracking.html?order=" +
                encodeURIComponent(order.order_number);

            trackButton.className = "view-order-btn";
            trackButton.textContent = "Track Order";

            // Keep button visible
            trackButton.style.display = "inline-block";
            trackButton.style.visibility = "visible";
            trackButton.style.opacity = "1";

            buttonContainer.appendChild(trackButton);

            footer.appendChild(totalBox);
            footer.appendChild(payment);
            footer.appendChild(buttonContainer);

            card.appendChild(footer);

            ordersList.appendChild(card);

        });
    }

    // =====================================
    // LOAD ORDERS FROM DJANGO
    // =====================================

    async function loadOrders() {

        try {

            const response = await fetch(API_URL, {
                credentials: "same-origin",
                headers: {
                    "Accept": "application/json"
                }
            });

            if (response.redirected) {
                window.location.href = response.url;
                return;
            }

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to load orders."
                );
            }

            allOrders = data.orders || [];

            renderOrders();

        } catch (error) {

            console.error("My Orders Error:", error);

            ordersList.hidden = false;
            ordersList.textContent =
                "Unable to load orders. Please try again.";

            emptyState.hidden = true;
        }
    }

    // =====================================
    // FILTER BUTTONS
    // =====================================

    orderTabs.addEventListener("click", function (event) {

        const button = event.target.closest(".order-tab");

        if (!button) return;

        document.querySelectorAll(".order-tab").forEach(tab => {
            tab.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderOrders();
    });

    // =====================================
    // CART COUNT
    // =====================================

    async function updateCartCount() {

        try {

            const response = await fetch(
                "/store/customer/cart/get/",
                { credentials: "same-origin" }
            );

            const data = await response.json();

            const count = document.getElementById("cartCount");

            if (count && data.success) {
                count.textContent = data.count || 0;
            }

        } catch (error) {
            console.error("Cart count error:", error);
        }
    }

    // =====================================
    // INITIALIZE
    // =====================================

    loadOrders();
    updateCartCount();

});
