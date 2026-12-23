
document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. GET ELEMENTS
    // =====================================

    const checkoutForm = document.getElementById("checkoutForm");
    const checkoutItems = document.getElementById("checkoutItems");

    const subtotalElement = document.getElementById("checkoutSubtotal");
    const deliveryElement = document.getElementById("checkoutDelivery");
    const discountElement = document.getElementById("checkoutDiscount");
    const totalElement = document.getElementById("checkoutTotal");

    const itemCountElement = document.getElementById("summaryItemCount");
    const checkoutMessage = document.getElementById("checkoutMessage");
    const placeOrderBtn = document.getElementById("placeOrderBtn");

    // =====================================
    // 2. GET CART DATA
    // =====================================

    let cart = [];

    try {
        cart = JSON.parse(localStorage.getItem("cart")) || [];
    } catch (error) {
        console.error("Unable to read cart:", error);
        cart = [];
    }

    const formatPrice = function (amount) {
        return "₹" + Number(amount).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });
    };

    const getProductName = function (item) {
        return item.name || item.title || "Product";
    };

    const getProductPrice = function (item) {
        return Number(item.price) || 0;
    };

    const getProductQuantity = function (item) {
        return Math.max(1, Number(item.quantity) || 1);
    };

    // =====================================
    // 3. CALCULATE TOTAL
    // =====================================

    let subtotal = 0;
    let totalItems = 0;

    cart.forEach(function (item) {

        const price = getProductPrice(item);
        const quantity = getProductQuantity(item);

        subtotal += price * quantity;
        totalItems += quantity;

    });

    // Demo delivery charge
    const deliveryFee = cart.length > 0 ? 50 : 0;

    // No discount applied currently
    const discount = 0;

    const totalAmount = subtotal + deliveryFee - discount;


    // =====================================
    // 4. DISPLAY CART PRODUCTS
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
            image.src = item.image || "../../assets/customer_home/logo/arcticons_lotus.png";
            image.alt = getProductName(item);

            image.onerror = function () {
                this.src = "../../assets/customer_home/logo/arcticons_lotus.png";
            };

            const info = document.createElement("div");
            info.className = "checkout-product-info";

            const name = document.createElement("h4");
            name.textContent = getProductName(item);

            const quantity = document.createElement("p");
            quantity.textContent = "Quantity: " + getProductQuantity(item);

            info.appendChild(name);
            info.appendChild(quantity);

            const price = document.createElement("span");
            price.className = "checkout-product-price";
            price.textContent = formatPrice(
                getProductPrice(item) * getProductQuantity(item)
            );

            product.appendChild(image);
            product.appendChild(info);
            product.appendChild(price);

            checkoutItems.appendChild(product);

        });

        placeOrderBtn.disabled = false;

    }


    // =====================================
    // 5. DISPLAY ORDER SUMMARY
    // =====================================

    function updateOrderSummary() {

        itemCountElement.textContent =
            totalItems + (totalItems === 1 ? " Item" : " Items");

        subtotalElement.textContent = formatPrice(subtotal);
        deliveryElement.textContent = formatPrice(deliveryFee);
        discountElement.textContent = formatPrice(discount);
        totalElement.textContent = formatPrice(totalAmount);

    }


    // =====================================
    // 6. AUTO-FILL CUSTOMER DETAILS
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
        console.error("Unable to load customer profile:", error);
    }


    // =====================================
    // 7. PLACE ORDER
    // =====================================

    checkoutForm.addEventListener("submit", function (event) {

        event.preventDefault();

        checkoutMessage.textContent = "";
        checkoutMessage.className = "checkout-message";

        if (cart.length === 0) {

            showMessage("Your cart is empty. Please add products first.", "error");
            return;

        }

        // Get delivery details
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

        const paymentMethod = document.querySelector(
            'input[name="paymentMethod"]:checked'
        ).value;

        // Validate phone number
        if (!/^[6-9][0-9]{9}$/.test(customerPhone)) {
            showMessage("Please enter a valid 10-digit mobile number.", "error");
            return;
        }

        // Validate PIN code
        if (!/^[0-9]{6}$/.test(pincode)) {
            showMessage("Please enter a valid 6-digit PIN code.", "error");
            return;
        }

        // Validate email
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
            showMessage("Please enter a valid email address.", "error");
            return;
        }

        // Prevent duplicate clicks
        placeOrderBtn.disabled = true;
        placeOrderBtn.textContent = "Placing Your Order...";

        // Generate order ID
        const orderId = "SS" + Date.now();

        // Create order object
        const order = {

            orderId: orderId,

            customer: {
                name: customerName,
                email: customerEmail,
                phone: customerPhone
            },

            address: {
                street: address,
                city: city,
                state: state,
                pincode: pincode,
                landmark: landmark
            },

            products: cart.map(function (item) {
                return {
                    id: item.id || null,
                    name: getProductName(item),
                    price: getProductPrice(item),
                    image: item.image || "",
                    quantity: getProductQuantity(item)
                };
            }),

            subtotal: subtotal,
            deliveryFee: deliveryFee,
            discount: discount,
            totalAmount: totalAmount,

            paymentMethod: paymentMethod,
            paymentStatus: "Pending",

            orderNote: orderNote,

            orderStatus: "Order Placed",

            orderDate: new Date().toISOString()

        };


        // Save latest order
        localStorage.setItem("latestOrder", JSON.stringify(order));

        // Save all orders
        let existingOrders = [];

        try {
            existingOrders = JSON.parse(
                localStorage.getItem("orders")
            ) || [];
        } catch (error) {
            existingOrders = [];
        }

        existingOrders.push(order);

        localStorage.setItem(
            "orders",
            JSON.stringify(existingOrders)
        );

        // Clear cart after successful order placement
        localStorage.removeItem("cart");

        // Redirect to confirmation page
        showMessage("Your order has been placed successfully!", "success");

        setTimeout(function () {
            window.location.href = "order_confirmation.html";
        }, 1000);

    });


    // =====================================
    // 8. MESSAGE FUNCTION
    // =====================================

    function showMessage(message, type) {

        checkoutMessage.textContent = message;
        checkoutMessage.className = "checkout-message " + type;

    }


    // =====================================
    // 9. INITIALIZE CHECKOUT
    // =====================================

    displayCheckoutItems();
    updateOrderSummary();

});
