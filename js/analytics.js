
/* =========================================
   STARTUPSAKHI — SELLER ANALYTICS
   Django Backend Connected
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

const productsMenuToggle = document.getElementById("productsMenuToggle");

if (productsMenuToggle) {
  productsMenuToggle.addEventListener("click", () => {
    const navGroup = productsMenuToggle.closest(".nav-group");

    if (!navGroup) return;

    const isOpen = navGroup.classList.toggle("open");

    productsMenuToggle.setAttribute("aria-expanded", isOpen);
  });
}


/* 3. HTML ELEMENTS */

const periodSelect = document.getElementById("analyticsPeriod");
const chartTypeSelect = document.getElementById("salesChartType");

const totalSalesElement = document.getElementById("analyticsTotalSales");
const totalOrdersElement = document.getElementById("analyticsTotalOrders");
const productsSoldElement = document.getElementById("analyticsProductsSold");
const averageOrderElement = document.getElementById("analyticsAverageOrder");

const completedOrdersElement = document.getElementById("completedOrders");
const pendingOrdersElement = document.getElementById("pendingOrders");
const cancelledOrdersElement = document.getElementById("cancelledOrders");


/* 4. FORMAT FUNCTIONS */

function formatCurrency(value) {
  return "₹" + Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2
  });
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-IN");
}


/* 5. GROWTH TEXT */

function updateGrowth(elementId, value) {
  const element = document.getElementById(elementId);

  if (!element) return;

  value = Number(value || 0);

  const isPositive = value >= 0;

  element.classList.toggle("positive", isPositive);
  element.classList.toggle("negative", !isPositive);

  element.textContent =
    (isPositive ? "↑ " : "↓ ") +
    Math.abs(value) +
    "% compared to previous period";
}


/* 6. UPDATE OVERVIEW CARDS */

function updateAnalyticsCards(data) {

  const overview = data.overview;

  if (!overview) return;

  if (totalSalesElement) {
    totalSalesElement.textContent = formatCurrency(overview.sales);
  }

  if (totalOrdersElement) {
    totalOrdersElement.textContent = formatNumber(overview.orders);
  }

  if (productsSoldElement) {
    productsSoldElement.textContent = formatNumber(overview.products_sold);
  }

  if (averageOrderElement) {
    averageOrderElement.textContent = formatCurrency(overview.average_order);
  }

  updateGrowth("salesGrowth", overview.sales_growth);
  updateGrowth("ordersGrowth", overview.orders_growth);
  updateGrowth("productsGrowth", overview.products_growth);
  updateGrowth("averageGrowth", overview.average_growth);
}


/* 7. SALES PERFORMANCE CHART */

let salesChart = null;

function createSalesChart() {

  const canvas = document.getElementById("salesPerformanceChart");

  if (!canvas || typeof Chart === "undefined") return;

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


/* 8. UPDATE SALES CHART WITH DATABASE DATA */

function updateSalesChart(data) {

  if (!salesChart || !data.sales_chart) return;

  const selectedType = chartTypeSelect
    ? chartTypeSelect.value
    : "weekly";

  const chartData = data.sales_chart[selectedType];

  if (!chartData) return;

  salesChart.data.labels = chartData.labels || [];
  salesChart.data.datasets[0].data = chartData.values || [];

  salesChart.update();
}


/* 9. ORDER INSIGHTS CHART */

let orderChart = null;

function createOrderChart() {

  const canvas = document.getElementById("orderInsightsChart");

  if (!canvas || typeof Chart === "undefined") return;

  orderChart = new Chart(canvas, {
    type: "doughnut",

    data: {
      labels: ["Completed", "Pending", "Cancelled"],

      datasets: [{
        data: [0, 0, 0],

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


/* 10. UPDATE ORDER CHART */

function updateOrderChart(data) {

  if (!orderChart || !data.order_insights) return;

  const insights = data.order_insights;

  const completed = Number(insights.completed || 0);
  const pending = Number(insights.pending || 0);
  const cancelled = Number(insights.cancelled || 0);

  orderChart.data.datasets[0].data = [
    completed,
    pending,
    cancelled
  ];

  orderChart.update();

  if (completedOrdersElement) {
    completedOrdersElement.textContent = formatNumber(completed);
  }

  if (pendingOrdersElement) {
    pendingOrdersElement.textContent = formatNumber(pending);
  }

  if (cancelledOrdersElement) {
    cancelledOrdersElement.textContent = formatNumber(cancelled);
  }
}


/* 11. TOP SELLING PRODUCTS */

function updateTopProducts(products) {

  const container = document.getElementById("topProductsList");

  if (!container) return;

  container.innerHTML = "";

  if (!products || products.length === 0) {

    container.innerHTML = `
      <p class="empty-message">No product sales available yet.</p>
    `;

    return;
  }

  products.forEach((product, index) => {

    const item = document.createElement("div");

    item.className = "top-product-item";

    const details = document.createElement("div");
    details.className = "top-product-details";

    const name = document.createElement("h4");
    name.textContent = product.name || "Product";

    const category = document.createElement("p");
    category.textContent = product.category || "Uncategorised";

    const sales = document.createElement("div");
    sales.className = "top-product-sales";

    const quantity = document.createElement("span");
    quantity.textContent = formatNumber(product.sold) + " sold";

    const revenue = document.createElement("strong");
    revenue.textContent = formatCurrency(product.revenue);

    details.appendChild(name);
    details.appendChild(category);

    sales.appendChild(quantity);
    sales.appendChild(revenue);

    item.appendChild(details);
    item.appendChild(sales);

    container.appendChild(item);
  });
}


/* 12. STORE INSIGHTS */

function updateStoreInsights(data) {

  const bestCategory = document.getElementById("bestCategory");
  const customerOrders = document.getElementById("customerOrders");
  const storePerformance = document.getElementById("storePerformance");

  if (bestCategory) {
    bestCategory.textContent = data.best_category || "No sales yet";
  }

  if (customerOrders) {
    customerOrders.textContent = formatNumber(data.customer_orders);
  }

  if (storePerformance) {
    storePerformance.textContent =
      data.store_performance || "No performance data";
  }
}


/* 13. FETCH ANALYTICS FROM DJANGO */

async function loadAnalytics() {

  const selectedPeriod = periodSelect
    ? periodSelect.value
    : "30";

  try {

    const response = await fetch(
      `/store/seller/analytics/get/?period=${selectedPeriod}`,
      {
        method: "GET",
        credentials: "same-origin",
        headers: {
          "X-Requested-With": "XMLHttpRequest"
        }
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load analytics.");
    }

    updateAnalyticsCards(data);
    updateSalesChart(data);
    updateOrderChart(data);
    updateTopProducts(data.top_products);
    updateStoreInsights(data);

  } catch (error) {

    console.error("Analytics Loading Error:", error);

    alert("Unable to load analytics. Please refresh the page.");

  }
}


/* 14. FILTER EVENTS */

if (periodSelect) {

  periodSelect.addEventListener("change", () => {
    loadAnalytics();
  });

}

if (chartTypeSelect) {

  chartTypeSelect.addEventListener("change", () => {
    loadAnalytics();
  });

}


/* 15. INITIALIZE */

document.addEventListener("DOMContentLoaded", function() {

  if (typeof Chart === "undefined") {
    console.error("Chart.js failed to load.");
    return;
  }

  createSalesChart();
  createOrderChart();

  loadAnalytics();

});
