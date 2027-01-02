
/* =====================================
   STARTUPSAKHI — ORDER CONFIRMATION
   DJANGO ORDER DATA INTEGRATION
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const orderData = JSON.parse(
        localStorage.getItem("latestOrder") || "null"
    );

    // =====================================
    // CHECK ORDER
    // =====================================

    if (!orderData) {
        document.getElementById("confirmationOrderId").textContent =
            "Order details unavailable";

        document.getElementById("confirmedProducts").textContent =
            "Please visit My Orders to view your orders.";

        return;
    }

    // =====================================
    // HELPERS
    // =====================================

    function formatPrice(amount) {
        return "₹" + Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function setText(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value || "";
    }

    // =====================================
    // ORDER NUMBER AND DATE
    // =====================================

    setText(
        "confirmationOrderId",
        orderData.order_number || orderData.id
    );

    if (orderData.created_at) {
        const date = new Date(orderData.created_at);

        setText(
            "confirmationDate",
            "Placed on " + date.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric"
            })
        );
    }

    // =====================================
    // ORDER PRODUCTS
    // =====================================

    const productsContainer =
        document.getElementById("confirmedProducts");

    productsContainer.innerHTML = "";

    (orderData.items || []).forEach(function (item) {

        const product = document.createElement("div");
        product.className = "confirmed-product";

        const image = document.createElement("img");

        image.src = item.image ||
            "../../assets/customer_home/logo/arcticons_lotus.png";

        image.alt = item.name || "Product";

        image.onerror = function () {
            this.onerror = null;
            this.src = "../../assets/customer_home/logo/arcticons_lotus.png";
        };

        const info = document.createElement("div");
        info.className = "confirmed-product-info";

        const name = document.createElement("h3");
        name.textContent = item.name || "Product";

        const quantity = document.createElement("p");
        quantity.textContent = "Quantity: " + item.quantity;

        info.appendChild(name);
        info.appendChild(quantity);

        const price = document.createElement("strong");

        price.textContent = formatPrice(
            item.subtotal ||
            Number(item.price) * Number(item.quantity)
        );

        product.appendChild(image);
        product.appendChild(info);
        product.appendChild(price);

        productsContainer.appendChild(product);
    });

    // =====================================
    // DELIVERY DETAILS
    // =====================================

    setText(
        "deliveryCustomerName",
        orderData.customer_name
    );

    setText(
        "deliveryAddress",
        orderData.shipping_address
    );

    setText(
        "deliveryPhone",
        orderData.customer_phone
    );

    setText(
        "deliveryEmail",
        orderData.customer_email
    );

    // =====================================
    // PAYMENT SUMMARY
    // =====================================

    setText(
        "confirmedSubtotal",
        formatPrice(orderData.subtotal)
    );

    setText(
        "confirmedDelivery",
        formatPrice(orderData.delivery_fee)
    );

    setText(
        "confirmedDiscount",
        formatPrice(orderData.discount)
    );

    setText(
        "confirmedTotal",
        formatPrice(orderData.total_amount)
    );

    setText(
        "confirmedPaymentMethod",
        "Cash on Delivery"
    );

    setText(
        "confirmedPaymentStatus",
        "Pending"
    );

    // =====================================
    // CART COUNT
    // =====================================

    setText("cartCount", "0");

});
