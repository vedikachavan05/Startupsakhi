
/* =========================================
   STARTUPSAKHI — ORDER TRACKING
========================================= */

document.addEventListener("DOMContentLoaded", function () {

  const trackingContent = document.getElementById("trackingContent");
  const trackingEmpty = document.getElementById("trackingEmpty");

  const latestOrder = JSON.parse(localStorage.getItem("latestOrder") || "null");
  const orders = JSON.parse(localStorage.getItem("orders") || "[]");
  const trackingOrderId = localStorage.getItem("trackingOrderId");

  let order = null;

  if (trackingOrderId) {
    order = orders.find(item => item.orderId === trackingOrderId) || null;
  }

  if (!order && latestOrder) {
    order = latestOrder;
  }

  if (!order) {
    trackingContent.style.display = "none";
    trackingEmpty.style.display = "block";
    return;
  }

  trackingContent.style.display = "block";
  trackingEmpty.style.display = "none";

  // ORDER DETAILS

  document.getElementById("trackingOrderId").textContent =
    order.orderId || "--";

  document.getElementById("trackingOrderDate").textContent =
    order.orderDate
      ? new Date(order.orderDate).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric"
        })
      : "--";

  const status = order.orderStatus || "Order Placed";

  document.getElementById("currentOrderStatus").textContent = status;

  // TIMELINE

  const statuses = [
    "Order Placed",
    "Order Confirmed",
    "Preparing Your Order",
    "Shipped",
    "Out for Delivery",
    "Delivered"
  ];

  const timeline = document.querySelectorAll(".timeline-step");
  const currentIndex = statuses.indexOf(status);

  timeline.forEach((step, index) => {
    step.classList.remove("completed", "current");

    if (currentIndex >= 0) {
      if (index < currentIndex) {
        step.classList.add("completed");
      } else if (index === currentIndex) {
        step.classList.add("current");
      }
    } else if (status === "Cancelled" && index === 0) {
      step.classList.add("completed");
    }
  });

  // PRODUCTS

  const productsContainer = document.getElementById("trackingProducts");
  productsContainer.innerHTML = "";

  const products = order.products || [];

  if (products.length === 0) {
    productsContainer.innerHTML = "<p>No product details available.</p>";
  } else {
    products.forEach(product => {
      const item = document.createElement("div");
      item.className = "tracking-product";

      const image = document.createElement("img");
      image.src = product.image || "../../assets/customer_home/logo/arcticons_lotus.png";
      image.alt = product.name || "Product";

      const info = document.createElement("div");
      info.className = "tracking-product-info";

      const name = document.createElement("h4");
      name.textContent = product.name || "Product";

      const quantity = document.createElement("p");
      quantity.textContent = "Quantity: " + (product.quantity || 1);

      const price = document.createElement("span");
      price.className = "tracking-product-price";
      price.textContent = "₹" + (
        (Number(product.price) || 0) *
        (Number(product.quantity) || 1)
      ).toLocaleString("en-IN");

      image.onerror = function () {
        this.src = "../../assets/customer_home/logo/arcticons_lotus.png";
      };

      info.appendChild(name);
      info.appendChild(quantity);

      item.appendChild(image);
      item.appendChild(info);
      item.appendChild(price);

      productsContainer.appendChild(item);
    });
  }

  // DELIVERY DETAILS

  const customer = order.customer || {};
  const address = order.address || {};

  document.getElementById("trackingCustomer").textContent =
    customer.name || "--";

  document.getElementById("trackingPhone").textContent =
    customer.phone || "--";

  const fullAddress = [
    address.street,
    address.landmark,
    address.city,
    address.state,
    address.pincode
  ].filter(Boolean).join(", ");

  document.getElementById("trackingAddress").textContent =
    fullAddress || "Address not available";

});
