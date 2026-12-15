
/* =========================================================
   STARTUPSAKHI — SELLER DASHBOARD SCRIPT
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  // 1. DISPLAY CURRENT DATE

  const dateElement = document.getElementById("currentDate");

  if (dateElement) {
    const today = new Date();

    dateElement.textContent = today.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }


  // 2. MOBILE SIDEBAR TOGGLE

  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("dashboardSidebar");

  if (menuToggle && sidebar) {

    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("show");
    });

    // Close sidebar after selecting a navigation link

    sidebar.querySelectorAll(".nav-item").forEach(link => {
      link.addEventListener("click", () => {
        sidebar.classList.remove("show");
      });
    });

    // Close sidebar when clicking outside

    document.addEventListener("click", event => {
      if (
        sidebar.classList.contains("show") &&
        !sidebar.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        sidebar.classList.remove("show");
      }
    });
  }


  // 3. ACTIVE SIDEBAR NAVIGATION

  const navItems = document.querySelectorAll(".nav-item");

  navItems.forEach(item => {

    item.addEventListener("click", () => {

      navItems.forEach(nav => {
        nav.classList.remove("active");
      });

      item.classList.add("active");

    });

  });


  // 4. SALES CHART PERIOD SWITCHING

  const salesPeriod = document.getElementById("salesPeriod");
  const barChart = document.getElementById("barChart");
  const salesTotal = document.getElementById("salesTotal");

  const salesData = {

    week: {
      total: "₹12,500",
      values: [
        40, 65, 48, 85, 60, 95, 70
      ],
      labels: [
        "Mon", "Tue", "Wed", "Thu",
        "Fri", "Sat", "Sun"
      ]
    },

    month: {
      total: "₹48,200",
      values: [
        55, 70, 45, 85, 65, 95, 75
      ],
      labels: [
        "Week 1", "Week 2", "Week 3",
        "Week 4", "Week 5", "Week 6", "Week 7"
      ]
    }

  };

  if (salesPeriod && barChart) {

    salesPeriod.addEventListener("change", () => {

      const selected = salesData[salesPeriod.value];

      if (!selected) return;

      salesTotal.textContent = selected.total;

      barChart.innerHTML = "";

      selected.values.forEach((value, index) => {

        const group = document.createElement("div");
        group.className = "bar-group";

        const bar = document.createElement("div");
        bar.className = "bar";
        bar.style.height = value + "%";

        const label = document.createElement("span");
        label.textContent = selected.labels[index];

        group.appendChild(bar);
        group.appendChild(label);

        barChart.appendChild(group);

      });

    });

  }

});
