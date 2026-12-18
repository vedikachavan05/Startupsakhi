
/* =========================================
   STARTUPSAKHI — ANALYTICS JAVASCRIPT
========================================= */


/* 1. MOBILE SIDEBAR */

const menuToggle = document.getElementById("menuToggle");
const dashboardSidebar = document.getElementById("dashboardSidebar");

if (menuToggle && dashboardSidebar) {
  menuToggle.addEventListener("click", () => {
    dashboardSidebar.classList.toggle("show");
  });
}


/* 2. PRODUCTS SUBMENU */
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


/* 3. SAMPLE ANALYTICS DATA

   These are demonstration figures.
   Later we will connect real database data.
*/

const analyticsData = {
  7: {
    sales: 12500,
    orders: 34,
    products: 27,
    average: 368,
    salesGrowth: 8.5,
    ordersGrowth: 5.2,
    productsGrowth: 7.1,
    averageGrowth: 3.4,
    completed: 23,
    pending: 8,
    cancelled: 3,
    factor: 0.75
  },

  30: {
    sales: 45800,
    orders: 128,
    products: 96,
    average: 358,
    salesGrowth: 12.5,
    ordersGrowth: 8.2,
    productsGrowth: 6.4,
    averageGrowth: 4.1,
    completed: 86,
    pending: 28,
    cancelled: 14,
    factor: 1
  },

  90: {
    sales: 128500,
    orders: 356,
    products: 278,
    average: 361,
    salesGrowth: 16.8,
    ordersGrowth: 11.3,
    productsGrowth: 9.5,
    averageGrowth: 5.7,
    completed: 260,
    pending: 62,
    cancelled: 34,
    factor: 1.35
  },

  365: {
    sales: 486000,
    orders: 1320,
    products: 1045,
    average: 368,
    salesGrowth: 22.4,
    ordersGrowth: 18.6,
    productsGrowth: 14.2,
    averageGrowth: 7.8,
    completed: 1050,
    pending: 170,
    cancelled: 100,
    factor: 1.8
  }
};


/* 4. GET HTML ELEMENTS */

const periodSelect = document.getElementById("analyticsPeriod");
const chartTypeSelect = document.getElementById("salesChartType");

const totalSalesElement = document.getElementById("analyticsTotalSales");
const totalOrdersElement = document.getElementById("analyticsTotalOrders");
const productsSoldElement = document.getElementById("analyticsProductsSold");
const averageOrderElement = document.getElementById("analyticsAverageOrder");

const completedOrdersElement = document.getElementById("completedOrders");
const pendingOrdersElement = document.getElementById("pendingOrders");
const cancelledOrdersElement = document.getElementById("cancelledOrders");


/* 5. FORMAT NUMBERS */

function formatCurrency(value) {
  return "₹" + Number(value).toLocaleString("en-IN");
}

function formatNumber(value) {
  return Number(value).toLocaleString("en-IN");
}


/* 6. UPDATE GROWTH TEXT */

function updateGrowth(elementId, value) {
  const element = document.getElementById(elementId);

  if (!element) return;

  const isPositive = value >= 0;

  element.classList.toggle("positive", isPositive);
  element.classList.toggle("negative", !isPositive);

  element.textContent =
    (isPositive ? "↑ " : "↓ ") +
    Math.abs(value) +
    "% compared to previous period";
}


/* 7. UPDATE OVERVIEW CARDS */

function updateAnalyticsCards(period) {
  const data = analyticsData[period];

  if (!data) return;

  totalSalesElement.textContent = formatCurrency(data.sales);
  totalOrdersElement.textContent = formatNumber(data.orders);
  productsSoldElement.textContent = formatNumber(data.products);
  averageOrderElement.textContent = formatCurrency(data.average);

  updateGrowth("salesGrowth", data.salesGrowth);
  updateGrowth("ordersGrowth", data.ordersGrowth);
  updateGrowth("productsGrowth", data.productsGrowth);
  updateGrowth("averageGrowth", data.averageGrowth);

  completedOrdersElement.textContent = formatNumber(data.completed);
  pendingOrdersElement.textContent = formatNumber(data.pending);
  cancelledOrdersElement.textContent = formatNumber(data.cancelled);
}


/* 8. SALES CHART DATA */

const salesChartData = {

  daily: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    values: [1200, 1800, 1500, 2400, 2100, 3200, 2800]
  },

  weekly: {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    values: [8200, 10500, 11800, 15300]
  },

  monthly: {
    labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    values: [18000, 22000, 28500, 32000, 39000, 45800]
  }

};


/* 9. CREATE SALES PERFORMANCE CHART */

let salesChart = null;

function createSalesChart() {

  const canvas = document.getElementById("salesPerformanceChart");

  if (!canvas || typeof Chart === "undefined") {
    console.error("Chart.js or sales chart canvas is missing.");
    return;
  }

  const context = canvas.getContext("2d");

  const gradient = context.createLinearGradient(0, 0, 0, 300);

  gradient.addColorStop(0, "rgba(215, 123, 159, 0.28)");
  gradient.addColorStop(1, "rgba(215, 123, 159, 0.01)");

  salesChart = new Chart(context, {
    type: "line",

    data: {
      labels: [],
      datasets: [{
        label: "Sales",
        data: [],

        borderColor: "#d77b9f",
        backgroundColor: gradient,

        fill: true,
        tension: 0.4,

        borderWidth: 3,

        pointBackgroundColor: "#bb6488",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7
      }]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      interaction: {
        intersect: false,
        mode: "index"
      },

      plugins: {
        legend: {
          display: false
        },

        tooltip: {
          backgroundColor: "#492638",
          padding: 12,

          callbacks: {
            label: function(context) {
              return " Sales: " + formatCurrency(context.raw);
            }
          }
        }
      },

      scales: {
        y: {
          beginAtZero: true,

          grid: {
            color: "#f5eaf0"
          },

          ticks: {
            color: "#907984",
            font: {
              family: "Poppins",
              size: 10
            },

            callback: function(value) {
              return "₹" + Number(value).toLocaleString("en-IN");
            }
          }
        },

        x: {
          grid: {
            display: false
          },

          ticks: {
            color: "#907984",
            font: {
              family: "Poppins",
              size: 10
            }
          }
        }
      }
    }
  });
}


/* 10. UPDATE SALES CHART */

function updateSalesChart() {

  if (!salesChart) return;

  const selectedType = chartTypeSelect.value;
  const selectedPeriod = periodSelect.value;

  const chartData = salesChartData[selectedType];
  const factor = analyticsData[selectedPeriod].factor;

  const adjustedValues = chartData.values.map(value =>
    Math.round(value * factor)
  );

  salesChart.data.labels = chartData.labels;
  salesChart.data.datasets[0].data = adjustedValues;

  salesChart.update();
}


/* 11. CREATE ORDER INSIGHTS DOUGHNUT CHART */

let orderChart = null;

function createOrderChart() {

  const canvas = document.getElementById("orderInsightsChart");

  if (!canvas || typeof Chart === "undefined") {
    console.error("Order chart canvas is missing.");
    return;
  }

  orderChart = new Chart(canvas, {
    type: "doughnut",

    data: {
      labels: ["Completed", "Pending", "Cancelled"],

      datasets: [{
        data: [86, 28, 14],

        backgroundColor: [
          "#80a88a",
          "#e9bd7a",
          "#d98599"
        ],

        borderWidth: 3,
        borderColor: "#ffffff",
        hoverOffset: 7
      }]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      cutout: "70%",

      plugins: {
        legend: {
          display: false
        },

        tooltip: {
          backgroundColor: "#492638",
          padding: 12
        }
      }
    }
  });
}


/* 12. UPDATE ORDER CHART */

function updateOrderChart(period) {

  if (!orderChart) return;

  const data = analyticsData[period];

  orderChart.data.datasets[0].data = [
    data.completed,
    data.pending,
    data.cancelled
  ];

  orderChart.update();
}


/* 13. REPORTING PERIOD FILTER */

function updateReportingPeriod() {

  const selectedPeriod = periodSelect.value;

  updateAnalyticsCards(selectedPeriod);
  updateSalesChart();
  updateOrderChart(selectedPeriod);
}


/* 14. CHART TYPE FILTER */

function updateChartType() {
  updateSalesChart();
}


/* 15. EVENT LISTENERS */

if (periodSelect) {
  periodSelect.addEventListener("change", updateReportingPeriod);
}

if (chartTypeSelect) {
  chartTypeSelect.addEventListener("change", updateChartType);
}


/* 16. INITIALIZE ANALYTICS */

document.addEventListener("DOMContentLoaded", function() {

  if (typeof Chart === "undefined") {
    console.error("Chart.js failed to load.");
    return;
  }

  createSalesChart();
  createOrderChart();

  updateReportingPeriod();

});
