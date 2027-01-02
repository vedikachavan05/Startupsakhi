
/* =========================================
   STARTUPSAKHI — ORDER TRACKING
   DJANGO BACKEND INTEGRATION
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "/store/customer/orders/get/";

    const trackingContent = document.getElementById("trackingContent");
    const trackingEmpty = document.getElementById("trackingEmpty");

    const orderIdElement = document.getElementById("trackingOrderId");
    const orderDateElement = document.getElementById("trackingOrderDate");
    const currentStatusElement = document.getElementById("currentOrderStatus");

    const productsContainer = document.getElementById("trackingProducts");

    const customerElement = document.getElementById("trackingCustomer");
    const phoneElement = document.getElementById("trackingPhone");
    const addressElement = document.getElementById("trackingAddress");

    // =====================================
    // GET ORDER NUMBER FROM URL
    // =====================================

    const params = new URLSearchParams(window.location.search);
    const orderNumber = params.get("order");

    // =====================================
    // FORMAT DATE
    // =====================================

    function formatDate(date) {

        if (!date) return "--";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    }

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
    // ESCAPE HTML
    // =====================================

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    // =====================================
    // STATUS MAPPING
    // =====================================

    function getTrackingStep(status) {

        const steps = {
            "New": 0,
            "Accepted": 1,
            "Processing": 2,
            "Ready to Ship": 2,
            "Shipped": 3,
            "Delivered": 5
        };

        return steps[status] ?? -1;
    }

    // =====================================
    // UPDATE TIMELINE
    // =====================================

    function updateTimeline(status) {

        const timeline = document.querySelectorAll(
            ".timeline-step"
        );

        const currentStep = getTrackingStep(status);

        currentStatusElement.textContent = status;

        timeline.forEach((step, index) => {

            step.classList.remove("completed", "active", "cancelled");

            if (status === "Cancelled") {

                step.classList.add("cancelled");

                return;
            }

            if (index < currentStep) {
                step.classList.add("completed");
            }

            else if (index === currentStep) {
                step.classList.add("active");
            }

        });

        // Out for Delivery is not a status in the current Django model.
        timeline[4].style.display = "none";

        if (status === "Delivered") {
            timeline[5].classList.add("completed");
        }
    }

    // =====================================
    // DISPLAY PRODUCTS
    // =====================================

    function renderProducts(items) {

        productsContainer.innerHTML = "";

        if (!items || items.length === 0) {

            productsContainer.textContent = "No products found.";

            return;
        }

        items.forEach(item => {

            const product = document.createElement("div");
            product.className = "tracking-product";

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
            details.className = "tracking-product-details";

            const name = document.createElement("h4");
            name.textContent = item.name;

            const quantity = document.createElement("p");
            quantity.textContent = "Quantity: " + item.quantity;

            const price = document.createElement("strong");
            price.textContent = formatPrice(item.subtotal);

            details.append(name, quantity, price);

            product.append(image, details);

            productsContainer.appendChild(product);

        });
    }

    // =====================================
    // DISPLAY ORDER DETAILS
    // =====================================

    function displayOrder(order) {

        trackingContent.style.display = "block";
        trackingEmpty.style.display = "none";

        orderIdElement.textContent = order.order_number;

        orderDateElement.textContent = formatDate(
            order.created_at
        );

        updateTimeline(order.status);

        renderProducts(order.items);

        // Delivery information
        customerElement.textContent =
            order.customer_name || "--";

        phoneElement.textContent =
            order.customer_phone || "--";

        addressElement.textContent =
            order.shipping_address || "--";
    }

    // =====================================
    // LOAD ORDER FROM DJANGO
    // =====================================

    async function loadOrder() {

        if (!orderNumber) {

            trackingContent.style.display = "none";
            trackingEmpty.style.display = "block";

            return;
        }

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
                    data.message || "Unable to load order."
                );
            }

            const order = (data.orders || []).find(item =>
                String(item.order_number) === String(orderNumber)
            );

            if (!order) {

                trackingContent.style.display = "none";
                trackingEmpty.style.display = "block";

                return;
            }

            displayOrder(order);

        } catch (error) {

            console.error("Order Tracking Error:", error);

            trackingContent.style.display = "none";
            trackingEmpty.style.display = "block";
        }
    }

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

    loadOrder();
    updateCartCount();

});
