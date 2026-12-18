
/* =====================================================
   STARTUPSAKHI — VIEW ORDER JAVASCRIPT
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

  // 1. MOBILE SIDEBAR

  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("dashboardSidebar");

  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("show");
    });
  }



// 2. MY PRODUCTS SUBMENU

const productsMenuToggle =
  document.getElementById("productsMenuToggle");

const productsSubmenu =
  document.getElementById("productsSubmenu");

if (productsMenuToggle && productsSubmenu) {
  productsMenuToggle.addEventListener("click", () => {

    const navGroup = productsMenuToggle.closest(".nav-group");

    if (navGroup) {
      navGroup.classList.toggle("open");

      const expanded = navGroup.classList.contains("open");

      productsMenuToggle.setAttribute(
        "aria-expanded",
        String(expanded)
      );
    }

  });
}


  // 3. DEMO ORDERS

  const storageKey = "startupSakhiOrders";

  const demoOrders = [
    {
      orderId: "SS-1048",
      customerName: "Meera Joshi",
      productName: "Handwoven Tote Bag",
      date: "2026-12-17",
      amount: 1499,
      status: "New",
      email: "meera@example.com",
      phone: "+91 98765 43210",
      address: "Pune, Maharashtra, India",
      category: "Bags & Accessories",
      description: "Handcrafted tote bag made with traditional weaving techniques.",
      quantity: 1,
      productPrice: 1499,
      delivery: 0,
      discount: 0,
      paymentMethod: "UPI",
      paymentStatus: "Paid",
      note: "Please pack carefully. This is a gift."
    },
    {
      orderId: "SS-1047",
      customerName: "Ritika Shah",
      productName: "Macramé Plant Hanger",
      date: "2026-12-16",
      amount: 899,
      status: "Accepted",
      email: "ritika@example.com",
      phone: "+91 98765 43211",
      address: "Mumbai, Maharashtra, India",
      category: "Home Decor",
      description: "Handmade macramé plant hanger.",
      quantity: 1,
      productPrice: 899,
      delivery: 0,
      discount: 0,
      paymentMethod: "UPI",
      paymentStatus: "Paid",
      note: "No special instructions."
    },
    {
      orderId: "SS-1046",
      customerName: "Ananya Rao",
      productName: "Block Print Cushion Set",
      date: "2026-12-15",
      amount: 1850,
      status: "Processing",
      email: "ananya@example.com",
      phone: "+91 98765 43212",
      address: "Bengaluru, Karnataka, India",
      category: "Textiles",
      description: "Set of handcrafted block print cushion covers.",
      quantity: 1,
      productPrice: 1850,
      delivery: 0,
      discount: 0,
      paymentMethod: "Card",
      paymentStatus: "Paid",
      note: "Please use minimal packaging."
    },
    {
      orderId: "SS-1045",
      customerName: "Naina Kapoor",
      productName: "Indigo Table Runner",
      date: "2026-12-14",
      amount: 1200,
      status: "Delivered",
      email: "naina@example.com",
      phone: "+91 98765 43213",
      address: "Delhi, India",
      category: "Textiles",
      description: "Hand-dyed indigo table runner.",
      quantity: 1,
      productPrice: 1200,
      delivery: 0,
      discount: 0,
      paymentMethod: "UPI",
      paymentStatus: "Paid",
      note: "Thank you!"
    },
    {
      orderId: "SS-1044",
      customerName: "Priya Desai",
      productName: "Hand Painted Clay Vase",
      date: "2026-12-13",
      amount: 750,
      status: "Cancelled",
      email: "priya@example.com",
      phone: "+91 98765 43214",
      address: "Nashik, Maharashtra, India",
      category: "Pottery & Ceramics",
      description: "Decorative hand-painted clay vase.",
      quantity: 1,
      productPrice: 750,
      delivery: 0,
      discount: 0,
      paymentMethod: "UPI",
      paymentStatus: "Refunded",
      note: "Order cancelled."
    }
  ];


  let orders = [];

  try {
    orders = JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch (error) {
    orders = [];
  }

  if (!Array.isArray(orders) || orders.length === 0) {
    orders = demoOrders;
    localStorage.setItem(storageKey, JSON.stringify(orders));
  }


  // 4. GET SELECTED ORDER ID

  const params = new URLSearchParams(window.location.search);
  const orderId = params.get("id");

  const order = orders.find(item => item.orderId === orderId);

  if (!order) {
    alert("Order not found!");
    window.location.href = "sellerorders.html";
    return;
  }


  // 5. HELPER FUNCTIONS

  const setText = (id, value) => {
    const element = document.getElementById(id);

    if (element) {
      element.textContent = value ?? "";
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date + "T00:00:00").toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "long",
        year: "numeric"
      }
    );
  };


  // 6. DISPLAY ORDER DETAILS

  function renderOrderDetails() {

    setText("detailOrderId", "#" + order.orderId);
    setText("detailOrderDate", formatDate(order.date));

    setText("customerName", order.customerName);
    setText("customerAvatar", order.customerName.charAt(0).toUpperCase());

    setText("customerEmail", order.email);
    setText("customerPhone", order.phone);
    setText("customerAddress", order.address);

    setText("productCategory", order.category);
    setText("orderedProductName", order.productName);
    setText("orderedProductDescription", order.description);

    setText("productQuantity", order.quantity);
    setText("productPrice", "₹" + order.productPrice);
    setText(
      "productTotal",
      "₹" + (order.productPrice * order.quantity)
    );

    setText("paymentProductPrice", "₹" + order.productPrice);
    setText("paymentQuantity", order.quantity);
    setText("paymentDelivery", "₹" + order.delivery);
    setText("paymentDiscount", "₹" + order.discount);
    setText("paymentTotal", "₹" + order.amount);

    setText("paymentMethod", order.paymentMethod);
    setText("paymentStatus", order.paymentStatus);

    setText("customerNote", order.note);

    const statusSelect = document.getElementById("orderStatusSelect");

    if (statusSelect) {
      statusSelect.value = order.status;
    }

    renderStatus();
  }


  // 7. STATUS BADGE AND TIMELINE

  const statusSteps = [
    "Accepted",
    "Processing",
    "Ready to Ship",
    "Shipped",
    "Delivered"
  ];

  function renderStatus() {

    setText("currentOrderStatus", order.status);

    const statusSelect = document.getElementById("orderStatusSelect");

    if (statusSelect) {
      statusSelect.value = order.status;
    }

    const timeline = document.getElementById("orderTimeline");

    if (!timeline) return;

    const steps = timeline.querySelectorAll(".timeline-step");

    const currentIndex = statusSteps.indexOf(order.status);

    steps.forEach((step, index) => {

      step.classList.remove("completed", "active", "cancelled");

      if (order.status === "Cancelled") {
        if (index === 0) {
          step.classList.add("completed");
        }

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
  }


  // 8. UPDATE ORDER STATUS

  const updateStatusBtn =
    document.getElementById("updateStatusBtn");

  const statusSelect =
    document.getElementById("orderStatusSelect");

  const statusFeedback =
    document.getElementById("statusFeedback");

  if (updateStatusBtn && statusSelect) {

    updateStatusBtn.addEventListener("click", () => {

      const newStatus = statusSelect.value;

      if (!newStatus) return;

      order.status = newStatus;

      localStorage.setItem(
        storageKey,
        JSON.stringify(orders)
      );

      renderStatus();

      if (statusFeedback) {
        statusFeedback.textContent =
          "Order status updated successfully!";

        setTimeout(() => {
          statusFeedback.textContent = "";
        }, 3000);
      }
    });
  }


  // 9. INITIALIZE PAGE

  renderOrderDetails();

});
