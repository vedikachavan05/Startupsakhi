
/* =====================================================
   STARTUPSAKHI — SELLER EARNINGS JAVASCRIPT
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
/* PRODUCTS SUBMENU */

const productsMenuToggle =
  document.getElementById("productsMenuToggle");

if (productsMenuToggle) {

  productsMenuToggle.addEventListener("click", () => {

    const navGroup = productsMenuToggle.closest(".nav-group");

    const isOpen = navGroup.classList.toggle("open");

    productsMenuToggle.setAttribute(
      "aria-expanded",
      isOpen
    );

  });

}


  // 3. MONTHLY EARNINGS DATA

  const earningsData = {
    2026: [4200, 5600, 3800, 7200, 6100, 8200, 0, 0, 0, 0, 0, 0],
    2025: [2500, 3200, 2800, 4100, 3900, 4500, 5200, 4800, 5500, 6000, 5800, 6500]
  };

  const months = [
    "Jan", "Feb", "Mar", "Apr",
    "May", "Jun", "Jul", "Aug",
    "Sep", "Oct", "Nov", "Dec"
  ];

  const chartCanvas = document.getElementById("earningsChart");
  const chartYear = document.getElementById("chartYear");

  let earningsChart = null;

  function createEarningsChart(year) {

    if (!chartCanvas || typeof Chart === "undefined") return;

    if (earningsChart) {
      earningsChart.destroy();
    }

    earningsChart = new Chart(chartCanvas, {

      type: "bar",

      data: {
        labels: months,

        datasets: [{
          label: "Monthly Earnings (₹)",
          data: earningsData[year],

          backgroundColor: "#d77b9f",
          hoverBackgroundColor: "#bb6488",

          borderRadius: 7,
          borderSkipped: false,

          barThickness: 25
        }]
      },

      options: {

        responsive: true,
        maintainAspectRatio: false,

        plugins: {
          legend: {
            display: false
          },

          tooltip: {
            backgroundColor: "#71364f",
            padding: 12,

            callbacks: {
              label: function(context) {
                return " Earnings: ₹" +
                  context.parsed.y.toLocaleString("en-IN");
              }
            }
          }
        },

        scales: {

          y: {
            beginAtZero: true,

            grid: {
              color: "#f3e8ee"
            },

            ticks: {
              color: "#897781",

              callback: function(value) {
                return "₹" + value.toLocaleString("en-IN");
              }
            }
          },

          x: {
            grid: {
              display: false
            },

            ticks: {
              color: "#897781"
            }
          }

        }

      }

    });

  }

  if (chartCanvas && chartYear) {

    createEarningsChart(chartYear.value);

    chartYear.addEventListener("change", () => {
      createEarningsChart(chartYear.value);
    });

  }


  // 4. PAYMENT SEARCH AND FILTER

  const paymentSearch =
    document.getElementById("paymentSearch");

  const paymentFilter =
    document.getElementById("paymentFilter");

  const paymentTableBody =
    document.getElementById("paymentTableBody");

  const noResults =
    document.getElementById("noResults");

  function filterPayments() {

    if (!paymentTableBody) return;

    const searchValue = paymentSearch
      ? paymentSearch.value.toLowerCase().trim()
      : "";

    const filterValue = paymentFilter
      ? paymentFilter.value.toLowerCase()
      : "all";

    const rows = paymentTableBody.querySelectorAll("tr");

    let visibleRows = 0;

    rows.forEach(row => {

      const orderID =
        row.cells[0].textContent.toLowerCase();

      const status =
        row.dataset.status.toLowerCase();

      const matchesSearch =
        orderID.includes(searchValue);

      const matchesFilter =
        filterValue === "all" || status === filterValue;

      if (matchesSearch && matchesFilter) {

        row.style.display = "";
        visibleRows++;

      } else {

        row.style.display = "none";

      }

    });

    if (noResults) {
      noResults.hidden = visibleRows !== 0;
    }

  }

  if (paymentSearch) {
    paymentSearch.addEventListener("input", filterPayments);
  }

  if (paymentFilter) {
    paymentFilter.addEventListener("change", filterPayments);
  }


  // 5. DOWNLOAD PAYMENT REPORT

  const downloadReport =
    document.getElementById("downloadReport");

  if (downloadReport) {

    downloadReport.addEventListener("click", () => {

      const headers = [
        "Order ID",
        "Date",
        "Customer",
        "Order Amount",
        "Payment Status"
      ];

      const rows = [];

      if (paymentTableBody) {

        paymentTableBody.querySelectorAll("tr").forEach(row => {

          const cells = Array.from(row.cells).map(cell =>
            cell.textContent.trim()
          );

          rows.push(cells);

        });

      }

      const csvContent = [
        headers,
        ...rows
      ].map(row =>
        row.map(value =>
          '"' + value.replace(/"/g, '""') + '"'
        ).join(",")
      ).join("\n");

      const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
      );

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;
      link.download = "StartupSakhi_Earnings_Report.csv";

      document.body.appendChild(link);
      link.click();

      link.remove();
      URL.revokeObjectURL(url);

    });

  }

});
