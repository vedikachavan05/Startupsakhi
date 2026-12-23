
document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. GET LATEST ORDER
    // =====================================

    let order = null;

    try {
        order = JSON.parse(localStorage.getItem("latestOrder"));
    } catch (error) {
        console.error("Unable to load order:", error);
    }

    const productsContainer = document.getElementById("confirmedProducts");

    // =====================================
    // 2. CHECK ORDER AVAILABILITY
    // =====================================

    if (!order) {

        productsContainer.innerHTML = `
            <div class="confirmation-empty">
                <i class="fas fa-box-open"></i>
                <h3>No Recent Order Found</h3>
                <p>Please place an order before viewing confirmation.</p>
                <a href="categories.html">Explore Products</a>
            </div>
        `;

        return;
    }

    // =====================================
    // 3. FORMAT PRICE
    // =====================================

    function formatPrice(amount) {
        return "₹" + Number(amount || 0).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });
    }

    // =====================================
    // 4. DISPLAY ORDER NUMBER AND DATE
    // =====================================

    document.getElementById("confirmationOrderId").textContent =
        order.orderId || "N/A";

    const orderDate = new Date(order.orderDate);

    document.getElementById("confirmationDate").textContent =
        "Placed on " + (
            Number.isNaN(orderDate.getTime())
                ? "Date unavailable"
                : orderDate.toLocaleString("en-IN", {
                    dateStyle: "long",
                    timeStyle: "short"
                })
        );


    // =====================================
    // 5. DISPLAY ORDER PRODUCTS
    // =====================================

    productsContainer.innerHTML = "";

    const products = Array.isArray(order.products) ? order.products : [];

    if (products.length === 0) {

        productsContainer.innerHTML = `
            <div class="confirmation-empty">
                <h3>Product details unavailable</h3>
            </div>
        `;

    }

    products.forEach(function (item) {

        const product = document.createElement("div");
        product.className = "confirmed-product";

        const image = document.createElement("img");

        image.src = item.image ||
            "../../assets/customer_home/logo/arcticons_lotus.png";

        image.alt = item.name || "Product";

        image.onerror = function () {
            this.src = "../../assets/customer_home/logo/arcticons_lotus.png";
        };

        const info = document.createElement("div");
        info.className = "confirmed-product-info";

        const name = document.createElement("h4");
        name.textContent = item.name || "Product";

        const quantity = document.createElement("p");
        quantity.textContent = "Quantity: " + (Number(item.quantity) || 1);

        info.appendChild(name);
        info.appendChild(quantity);

        const price = document.createElement("span");
        price.className = "confirmed-product-price";

        price.textContent = formatPrice(
            (Number(item.price) || 0) * (Number(item.quantity) || 1)
        );

        product.appendChild(image);
        product.appendChild(info);
        product.appendChild(price);

        productsContainer.appendChild(product);

    });


    // =====================================
    // 6. DISPLAY DELIVERY INFORMATION
    // =====================================

    const customer = order.customer || {};
    const address = order.address || {};

    document.getElementById("deliveryCustomerName").textContent =
        customer.name || "Customer";

    document.getElementById("deliveryAddress").textContent = [
        address.street,
        address.landmark,
        address.city,
        address.state,
        address.pincode
    ].filter(Boolean).join(", ");

    document.getElementById("deliveryPhone").textContent =
        "Mobile: " + (customer.phone || "Not available");

    document.getElementById("deliveryEmail").textContent =
        "Email: " + (customer.email || "Not available");


    // =====================================
    // 7. DISPLAY PAYMENT SUMMARY
    // =====================================

    document.getElementById("confirmedSubtotal").textContent =
        formatPrice(order.subtotal);

    document.getElementById("confirmedDelivery").textContent =
        formatPrice(order.deliveryFee);

    document.getElementById("confirmedDiscount").textContent =
        formatPrice(order.discount);

    document.getElementById("confirmedTotal").textContent =
        formatPrice(order.totalAmount);

    document.getElementById("confirmedPaymentMethod").textContent =
        order.paymentMethod || "Not specified";

    document.getElementById("confirmedPaymentStatus").textContent =
        order.paymentStatus || "Pending";


    // =====================================
    // 8. SAVE TRACKING ORDER REFERENCE
    // =====================================

    localStorage.setItem(
        "trackingOrderId",
        order.orderId || ""
    );

});
