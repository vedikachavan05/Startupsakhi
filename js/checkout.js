
/* =====================================
   STARTUPSAKHI — CHECKOUT JS
   DJANGO BACKEND INTEGRATION
   CASH ON DELIVERY ONLY
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const CART_API = "/store/customer/cart/";
    const ORDER_API = "/store/customer/orders/place/";

    const checkoutForm = document.getElementById("checkoutForm");
    const checkoutItems = document.getElementById("checkoutItems");

    const subtotalElement = document.getElementById("checkoutSubtotal");
    const deliveryElement = document.getElementById("checkoutDelivery");
    const discountElement = document.getElementById("checkoutDiscount");
    const totalElement = document.getElementById("checkoutTotal");

    const itemCountElement = document.getElementById("summaryItemCount");
    const checkoutMessage = document.getElementById("checkoutMessage");
    const placeOrderBtn = document.getElementById("placeOrderBtn");

    let cart = [];
    let subtotal = 0;
    let totalItems = 0;

    const deliveryFee = 50;
    const discount = 0;

    // =====================================
    // CSRF TOKEN
    // =====================================

    function getCSRFToken() {

        const cookie = document.cookie
            .split("; ")
            .find(row => row.startsWith("csrftoken="));

        return cookie
            ? decodeURIComponent(cookie.split("=")[1])
            : "";
    }

    // =====================================
    // API REQUEST
    // =====================================

    async function apiRequest(url, method = "GET", body = null) {

        const options = {
            method,
            credentials: "same-origin",
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json"
            }
        };

        if (method !== "GET") {
            options.headers["X-CSRFToken"] = getCSRFToken();
        }

        if (body !== null) {
            options.body = JSON.stringify(body);
        }

        const response = await fetch(url, options);

        const data = await response.json();

        if (response.redirected) {
            window.location.href = response.url;
            throw new Error("Please log in to continue.");
        }

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Something went wrong.");
        }

        return data;
    }

    // =====================================
    // PRICE FORMAT
    // =====================================

    function formatPrice(amount) {

        return "₹" + Number(amount).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });
    }

    // =====================================
    // LOAD CART FROM DJANGO
    // =====================================

    async function loadCart() {

        try {

            const data = await apiRequest(
                CART_API + "get/"
            );

            cart = data.cart || [];

            calculateTotal();

            displayCheckoutItems();

            updateOrderSummary();

            updateCartCount(data.count || 0);

        } catch (error) {

            console.error("Checkout cart error:", error);

            showMessage(
                "Unable to load your cart. Please login and try again.",
                "error"
            );

            placeOrderBtn.disabled = true;
        }
    }

    // =====================================
    // UPDATE HEADER CART COUNT
    // =====================================

    function updateCartCount(count) {

        const cartCount = document.getElementById("cartCount");

        if (cartCount) {
            cartCount.textContent = count;
        }
    }

    // =====================================
    // CALCULATE TOTAL
    // =====================================

    function calculateTotal() {

        subtotal = 0;
        totalItems = 0;

        cart.forEach(function (item) {

            const price = Number(item.price) || 0;
            const quantity = Number(item.quantity) || 0;

            subtotal += price * quantity;
            totalItems += quantity;
        });
    }

    // =====================================
    // DISPLAY CHECKOUT PRODUCTS
    // =====================================

    function displayCheckoutItems() {

        checkoutItems.innerHTML = "";

        if (cart.length === 0) {

            checkoutItems.innerHTML = `
                <div class="empty-checkout">
                    <i class="fas fa-shopping-bag"></i>
                    <h3>Your Cart is Empty</h3>
                    <p>Add some beautiful products before checkout.</p>
                    <a href="categories.html">Explore Products</a>
                </div>
            `;

            placeOrderBtn.disabled = true;
            return;
        }

        cart.forEach(function (item) {

            const product = document.createElement("div");
            product.className = "checkout-product";

            const image = document.createElement("img");

            image.src = item.image ||
                "../../assets/customer_home/logo/arcticons_lotus.png";

            image.alt = item.name;

            image.onerror = function () {
                this.onerror = null;
                this.src = "../../assets/customer_home/logo/arcticons_lotus.png";
            };

            const info = document.createElement("div");
            info.className = "checkout-product-info";

            const name = document.createElement("h4");
            name.textContent = item.name;

            const quantity = document.createElement("p");
            quantity.textContent = "Quantity: " + item.quantity;

            info.appendChild(name);
            info.appendChild(quantity);

            const price = document.createElement("span");
            price.className = "checkout-product-price";

            price.textContent = formatPrice(
                Number(item.price) * Number(item.quantity)
            );

            product.appendChild(image);
            product.appendChild(info);
            product.appendChild(price);

            checkoutItems.appendChild(product);
        });

        placeOrderBtn.disabled = false;
    }

    // =====================================
    // UPDATE ORDER SUMMARY
    // =====================================

    function updateOrderSummary() {

        itemCountElement.textContent =
            totalItems + (totalItems === 1 ? " Item" : " Items");

        subtotalElement.textContent = formatPrice(subtotal);

        deliveryElement.textContent = formatPrice(
            cart.length > 0 ? deliveryFee : 0
        );

        discountElement.textContent = formatPrice(discount);

        totalElement.textContent = formatPrice(
            subtotal + (cart.length > 0 ? deliveryFee : 0) - discount
        );
    }

    // =====================================
    // AUTO-FILL CUSTOMER DETAILS
    // =====================================

    try {

        const customerProfile = JSON.parse(
            localStorage.getItem("customerProfile")
        );

        if (customerProfile) {

            document.getElementById("customerName").value =
                customerProfile.fullName || "";

            document.getElementById("customerEmail").value =
                customerProfile.email || "";

            document.getElementById("customerPhone").value =
                customerProfile.phone || "";
        }

    } catch (error) {

        console.error("Customer profile loading error:", error);
    }

    // =====================================
    // SHOW MESSAGE
    // =====================================

    function showMessage(message, type) {

        checkoutMessage.textContent = message;

        checkoutMessage.className =
            "checkout-message " + type;
    }

    // =====================================
    // PLACE ORDER — DJANGO
    // =====================================

    checkoutForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        checkoutMessage.textContent = "";
        checkoutMessage.className = "checkout-message";

        if (cart.length === 0) {

            showMessage(
                "Your cart is empty. Please add products first.",
                "error"
            );

            return;
        }

        const customerName =
            document.getElementById("customerName").value.trim();

        const customerEmail =
            document.getElementById("customerEmail").value.trim();

        const customerPhone =
            document.getElementById("customerPhone").value.trim();

        const address =
            document.getElementById("address").value.trim();

        const city =
            document.getElementById("city").value.trim();

        const state =
            document.getElementById("state").value.trim();

        const pincode =
            document.getElementById("pincode").value.trim();

        const landmark =
            document.getElementById("landmark").value.trim();

        const orderNote =
            document.getElementById("orderNote").value.trim();

        // =====================================
        // VALIDATION
        // =====================================

        if (!/^[6-9][0-9]{9}$/.test(customerPhone)) {

            showMessage(
                "Please enter a valid 10-digit mobile number.",
                "error"
            );

            return;
        }

        if (!/^[0-9]{6}$/.test(pincode)) {

            showMessage(
                "Please enter a valid 6-digit PIN code.",
                "error"
            );

            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {

            showMessage(
                "Please enter a valid email address.",
                "error"
            );

            return;
        }

        // =====================================
        // ORDER PAYLOAD
        // =====================================

        const orderData = {

            customer_name: customerName,
            customer_email: customerEmail,
            customer_phone: customerPhone,

            address: address,
            city: city,
            state: state,
            pincode: pincode,
            landmark: landmark,

            order_note: orderNote,

            payment_method: "COD"

        };

        // =====================================
        // SUBMIT ORDER
        // =====================================

        placeOrderBtn.disabled = true;
        placeOrderBtn.textContent = "Placing Your Order...";

        try {

            const data = await apiRequest(
                ORDER_API,
                "POST",
                orderData
            );

            if (data.order) {

    const confirmationOrder = {
        ...data.order,

        items: cart.map(item => ({
            id: item.id,
            name: item.name,
            image: item.image,
            price: Number(item.price),
            quantity: Number(item.quantity),
            subtotal: Number(item.price) * Number(item.quantity)
        })),

        subtotal: subtotal,
        delivery_fee: cart.length > 0 ? deliveryFee : 0,
        discount: discount,
        total_amount: subtotal + (cart.length > 0 ? deliveryFee : 0) - discount
    };

    localStorage.setItem(
        "latestOrder",
        JSON.stringify(confirmationOrder)
    );
}

            showMessage(
                "Your order has been placed successfully!",
                "success"
            );

            setTimeout(function () {

                window.location.href = "order_confirmation.html";

            }, 1000);

        } catch (error) {

            console.error("Order placement error:", error);

            showMessage(
                error.message || "Unable to place your order.",
                "error"
            );

            placeOrderBtn.disabled = false;

            placeOrderBtn.innerHTML =
                'Place Order <i class="fas fa-arrow-right"></i>';
        }

    });

    // =====================================
    // INITIALIZE CHECKOUT
    // =====================================

    loadCart();

});
