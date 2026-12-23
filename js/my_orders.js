
/* =========================================
   STARTUPSAKHI — MY ORDERS
========================================= */

const ordersList = document.getElementById("ordersList");
const emptyOrders = document.getElementById("emptyOrders");
const filterButtons = document.querySelectorAll(".filter-btn");

let orders = JSON.parse(localStorage.getItem("orders")) || [];
let currentFilter = "All";


// CART COUNT

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const count = cart.reduce((total, item) => total + Number(item.quantity || 0), 0);

    const cartCount = document.getElementById("cartCount");

    if (cartCount) {
        cartCount.textContent = count;
    }
}


// FORMAT DATE

function formatDate(date) {
    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// FORMAT CURRENCY

function formatPrice(price) {
    return Number(price || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });
}


// STATUS CLASS

function getStatusClass(status) {
    const value = String(status || "").toLowerCase();

    if (value === "processing") return "processing";
    if (value === "shipped") return "shipped";
    if (value === "delivered") return "delivered";
    if (value === "cancelled") return "cancelled";

    return "";
}


// RENDER ORDERS

function renderOrders() {

    ordersList.innerHTML = "";

    const filteredOrders = [...orders]
        .reverse()
        .filter(order => {
            return currentFilter === "All" ||
                order.orderStatus === currentFilter;
        });

    if (filteredOrders.length === 0) {
        emptyOrders.hidden = false;
        return;
    }

    emptyOrders.hidden = true;

    filteredOrders.forEach(order => {

        const products = Array.isArray(order.products) ? order.products : [];

        const itemCount = products.reduce(
            (total, product) => total + Number(product.quantity || 0),
            0
        );

        const productHTML = products.map(product => `
            <div class="order-product">

                <img
                    src="${escapeHTML(product.image || '')}"
                    alt="${escapeHTML(product.name || 'Product')}"
                    onerror="this.style.display='none'"
                >

                <div class="order-product-details">
                    <h4>${escapeHTML(product.name || 'Product')}</h4>
                    <p>Quantity: ${Number(product.quantity || 0)}</p>
                </div>

                <div class="order-product-price">
                    ${formatPrice(Number(product.price || 0) * Number(product.quantity || 0))}
                </div>

            </div>
        `).join("");

        const card = document.createElement("article");
        card.className = "order-card";

        card.innerHTML = `
            <div class="order-card-header">

                <div class="order-info">

                    <div>
                        <small>Order ID</small>
                        <strong>${escapeHTML(order.orderId || "N/A")}</strong>
                    </div>

                    <div>
                        <small>Order Date</small>
                        <strong>${formatDate(order.orderDate)}</strong>
                    </div>

                    <div>
                        <small>Items</small>
                        <strong>${itemCount} item(s)</strong>
                    </div>

                </div>

                <span class="order-status ${getStatusClass(order.orderStatus)}">
                    ${escapeHTML(order.orderStatus || "Order Placed")}
                </span>

            </div>

            <div class="order-card-body">
                <div class="order-products">
                    ${productHTML}
                </div>
            </div>

            <div class="order-card-footer">

                <div class="order-total">
                    <small>Total Amount</small>
                    <strong>${formatPrice(order.totalAmount)}</strong>
                </div>

                <div class="order-actions">
                    <button
                        class="view-order-btn"
                        type="button"
                        data-order-id="${escapeHTML(order.orderId || "")}"
                    >
                        View Order Details
                    </button>
                </div>

            </div>
        `;

        ordersList.appendChild(card);
    });
}


// BASIC HTML ESCAPING

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// FILTER BUTTONS

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderOrders();
    });

});


// VIEW ORDER DETAILS

ordersList.addEventListener("click", event => {

    const button = event.target.closest(".view-order-btn");

    if (!button) return;

    const orderId = button.dataset.orderId;

    const selectedOrder = orders.find(order => order.orderId === orderId);

    if (!selectedOrder) return;

    localStorage.setItem("latestOrder", JSON.stringify(selectedOrder));

    window.location.href = "order-confirmation.html";
});


// INITIALIZE

updateCartCount();
renderOrders();
