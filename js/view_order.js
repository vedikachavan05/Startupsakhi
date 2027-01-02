
/* =====================================================
   STARTUPSAKHI — VIEW ORDER
   Django Backend Connected
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTS
    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("dashboardSidebar");
    const productsMenuToggle = document.getElementById("productsMenuToggle");
    const productsSubmenu = document.getElementById("productsSubmenu");

    const statusSelect = document.getElementById("orderStatusSelect");
    const updateStatusBtn = document.getElementById("updateStatusBtn");
    const statusFeedback = document.getElementById("statusFeedback");

    // MOBILE SIDEBAR
    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", () => {
            sidebar.classList.toggle("show");
        });
    }

    // PRODUCTS SUBMENU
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

    // GET ORDER ITEM ID
    const params = new URLSearchParams(window.location.search);
    const itemId = params.get("id");

    if (!itemId || !/^\d+$/.test(itemId)) {
        showError("Invalid order ID.");
        return;
    }

    let currentOrder = null;

    // HELPER FUNCTIONS
    function setText(id, value) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = value ?? "";
        }
    }

    function formatCurrency(value) {
        return "₹" + Number(value || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function formatDate(date) {
        if (!date) return "Date unavailable";

        return new Date(date + "T00:00:00").toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );
    }

    function showError(message) {
        const content = document.querySelector(".view-order-content");

        if (content) {
            const error = document.createElement("p");
            error.textContent = message;
            error.style.padding = "20px";
            error.style.textAlign = "center";
            error.style.color = "#b42318";

            content.prepend(error);
        }
    }

    // LOAD ORDER DETAILS
    async function loadOrderDetails() {
        try {
            const response = await fetch(
                `/store/seller/orders/${itemId}/get/`,
                {
                    method: "GET",
                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Order could not be loaded.");
            }

            currentOrder = data.order;

            renderOrderDetails();

        } catch (error) {
            console.error("Order loading error:", error);
            showError(error.message || "Unable to load order details.");
        }
    }

    // DISPLAY ORDER
    function renderOrderDetails() {

        const order = currentOrder;
        const customer = order.customer;
        const product = order.product;
        const payment = order.payment;

        setText("detailOrderId", "#" + order.order_number);
        setText("detailOrderDate", formatDate(order.date));

        setText("customerName", customer.name);
        setText(
            "customerAvatar",
            customer.name ? customer.name.charAt(0).toUpperCase() : "C"
        );

        setText("customerEmail", customer.email || "Not available");
        setText("customerPhone", customer.phone || "Not available");
        setText("customerAddress", customer.address || "Not available");

        setText("productCategory", product.category);
        setText("orderedProductName", product.name);
        setText("orderedProductDescription", product.description);

        setText("productQuantity", product.quantity);
        setText("productPrice", formatCurrency(product.price));
        setText("productTotal", formatCurrency(product.subtotal));

        setText("paymentProductPrice", formatCurrency(product.price));
        setText("paymentQuantity", product.quantity);
        setText("paymentDelivery", "Not available");
        setText("paymentDiscount", "Not available");
        setText("paymentTotal", formatCurrency(payment.total));

        setText("paymentMethod", payment.method);
        setText("paymentStatus", payment.status);

        setText("customerNote", "No special instructions available.");

        // PRODUCT IMAGE
        const imageContainer = document.getElementById(
            "productImagePlaceholder"
        );

        if (imageContainer) {
            imageContainer.innerHTML = "";

            if (product.image) {
                const image = document.createElement("img");
                image.src = product.image;
                image.alt = product.name;
                image.style.width = "100%";
                image.style.height = "100%";
                image.style.objectFit = "cover";

                imageContainer.appendChild(image);
            } else {
                imageContainer.textContent = "♧";
            }
        }

        renderStatus();
    }

    // STATUS TIMELINE
    const statusSteps = [
        "Accepted",
        "Processing",
        "Ready to Ship",
        "Shipped",
        "Delivered"
    ];

    function renderStatus() {

        const status = currentOrder.status;

        setText("currentOrderStatus", status);

        if (statusSelect) {
            statusSelect.value = status;
        }

        const timeline = document.getElementById("orderTimeline");

        if (!timeline) return;

        const steps = timeline.querySelectorAll(".timeline-step");

        const currentIndex = statusSteps.indexOf(status);

        steps.forEach((step, index) => {

            step.classList.remove("completed", "active", "cancelled");

            if (status === "Cancelled") {
                step.classList.add("cancelled");
                return;
            }

            if (index === 0) {
                step.classList.add("completed");
                return;
            }

            const stepIndex = index - 1;

            if (stepIndex < currentIndex) {
                step.classList.add("completed");
            } else if (stepIndex === currentIndex) {
                step.classList.add("active");
            }
        });

        if (status === "Delivered") {
            steps.forEach(step => step.classList.add("completed"));
        }

        if (statusSelect) {
            statusSelect.disabled =
                status === "Cancelled" || status === "Delivered";
        }

        if (updateStatusBtn) {
            updateStatusBtn.disabled =
                status === "Cancelled" || status === "Delivered";
        }
    }

    // UPDATE STATUS IN DJANGO
    if (updateStatusBtn && statusSelect) {

        updateStatusBtn.addEventListener("click", async () => {

            if (!currentOrder) return;

            const newStatus = statusSelect.value;

            if (newStatus === currentOrder.status) {
                if (statusFeedback) {
                    statusFeedback.textContent = "No status changes made.";
                }
                return;
            }

            updateStatusBtn.disabled = true;
            updateStatusBtn.textContent = "Updating...";

            try {
                const response = await fetch(
                    `/store/seller/orders/${itemId}/update/`,
                    {
                        method: "POST",
                        credentials: "same-origin",
                        headers: {
                            "Content-Type": "application/json",
                            "X-CSRFToken": getCookie("csrftoken")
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

                currentOrder.status = newStatus;

                renderStatus();

                if (statusFeedback) {
                    statusFeedback.textContent =
                        "Order status updated successfully!";
                }

            } catch (error) {

                console.error("Status update error:", error);

                if (statusFeedback) {
                    statusFeedback.textContent =
                        error.message || "Unable to update order status.";
                }

                statusSelect.value = currentOrder.status;

            } finally {
                updateStatusBtn.textContent = "Update Status →";
                updateStatusBtn.disabled =
                    currentOrder.status === "Cancelled" ||
                    currentOrder.status === "Delivered";
            }
        });
    }

    // CSRF COOKIE
    function getCookie(name) {

        const cookies = document.cookie ? document.cookie.split(";") : [];

        for (let cookie of cookies) {
            cookie = cookie.trim();

            if (cookie.startsWith(name + "=")) {
                return decodeURIComponent(
                    cookie.substring(name.length + 1)
                );
            }
        }

        return "";
    }

    // INITIALIZE
    loadOrderDetails();

});
