
/* =====================================================
   STARTUPSAKHI — SELLER ORDER MANAGEMENT
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

  // ELEMENTS
  const ordersTableBody = document.getElementById("ordersTableBody");
  const searchInput = document.getElementById("orderSearch");
  const sortSelect = document.getElementById("orderSort");
  const filterTabs = document.getElementById("orderFilterTabs");
  const noOrdersMessage = document.getElementById("noOrdersMessage");

  if (!ordersTableBody) return;

  // MOBILE SIDEBAR
  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("dashboardSidebar");

  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("show");
    });
  }

  const productsMenuToggle = document.getElementById("productsMenuToggle");
const productsSubmenu = document.getElementById("productsSubmenu");

if (productsMenuToggle && productsSubmenu) {
  productsMenuToggle.addEventListener("click", () => {

    const navGroup = productsMenuToggle.closest(".nav-group");

    navGroup.classList.toggle("open");

    const expanded = navGroup.classList.contains("open");

    productsMenuToggle.setAttribute(
      "aria-expanded",
      String(expanded)
    );
  });
}

  // CURRENT DATE
  const currentDate = document.getElementById("currentDate");

  if (currentDate) {
    currentDate.textContent = new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  // ORDER DATA
  const orderRows = Array.from(
    ordersTableBody.querySelectorAll("tr")
  );

  let activeStatus = "all";

  // UPDATE SUMMARY CARDS
  function updateOrderStats() {

    const total = orderRows.length;

    const newCount = orderRows.filter(
      row => row.dataset.status === "New"
    ).length;

    const inProgress = orderRows.filter(row =>
      ["Accepted", "Processing", "Ready to Ship", "Shipped"]
        .includes(row.dataset.status)
    ).length;

    const completed = orderRows.filter(
      row => row.dataset.status === "Delivered"
    ).length;

    document.getElementById("totalOrders").textContent = total;
    document.getElementById("newOrders").textContent = newCount;
    document.getElementById("processingOrders").textContent = inProgress;
    document.getElementById("completedOrders").textContent = completed;
  }

  // SEARCH, FILTER AND SORT
  function filterOrders() {

    const searchText = searchInput.value.toLowerCase().trim();

    let visibleRows = [];

    orderRows.forEach(row => {

      const rowText = row.textContent.toLowerCase();
      const rowStatus = row.dataset.status;

      const matchesSearch = rowText.includes(searchText);

      const matchesStatus =
        activeStatus === "all" || rowStatus === activeStatus;

      const shouldShow = matchesSearch && matchesStatus;

      row.style.display = shouldShow ? "" : "none";

      if (shouldShow) {
        visibleRows.push(row);
      }

    });

    // SORTING
    const sortValue = sortSelect.value;

    visibleRows.sort((a, b) => {

      if (sortValue === "newest") {
        return new Date(b.dataset.date) - new Date(a.dataset.date);
      }

      if (sortValue === "oldest") {
        return new Date(a.dataset.date) - new Date(b.dataset.date);
      }

      if (sortValue === "highest") {
        return Number(b.dataset.amount) - Number(a.dataset.amount);
      }

      if (sortValue === "lowest") {
        return Number(a.dataset.amount) - Number(b.dataset.amount);
      }

      return 0;
    });

    // REORDER VISIBLE ROWS
    visibleRows.forEach(row => {
      ordersTableBody.appendChild(row);
    });

    // UPDATE VISIBLE COUNT
    document.getElementById("visibleOrderCount").textContent =
      visibleRows.length;

    // EMPTY MESSAGE
    noOrdersMessage.style.display =
      visibleRows.length === 0 ? "block" : "none";
  }

  // SEARCH EVENT
  if (searchInput) {
    searchInput.addEventListener("input", filterOrders);
  }

  // SORT EVENT
  if (sortSelect) {
    sortSelect.addEventListener("change", filterOrders);
  }

  // STATUS FILTER EVENTS
  if (filterTabs) {

    filterTabs.addEventListener("click", event => {

      const button = event.target.closest(".order-filter");

      if (!button) return;

      activeStatus = button.dataset.status;

      document.querySelectorAll(".order-filter").forEach(tab => {
        tab.classList.remove("active");
      });

      button.classList.add("active");

      filterOrders();
    });

  }

  // INITIALIZE
  updateOrderStats();
  filterOrders();

});
