
/* =====================================================
   STARTUPSAKHI — ADMIN ANALYTICS
   DATABASE CONNECTED
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "/store/admin/analytics/";

    /* ELEMENTS */

    const periodFilter = document.getElementById("analyticsPeriod");
    const updatedText = document.getElementById("analyticsUpdated");

    const totalRevenue = document.getElementById("totalRevenue");
    const totalOrders = document.getElementById("totalOrders");
    const totalCustomers = document.getElementById("totalCustomers");
    const totalBusinesses = document.getElementById("totalBusinesses");

    const approvedProducts = document.getElementById("approvedProducts");
    const pendingProducts = document.getElementById("pendingProducts");

    const approvedBusinesses = document.getElementById("approvedBusinesses");
    const pendingBusinesses = document.getElementById("pendingBusinesses");

    const resolvedComplaints = document.getElementById("resolvedComplaints");
    const pendingComplaints = document.getElementById("pendingComplaints");

    const businessTableBody = document.getElementById("businessPerformanceBody");
    const exportButton = document.getElementById("exportReportBtn");

    let currentData = null;
    let revenueChart = null;
    let ordersChart = null;

    const periodNames = {
        all: "All Time",
        month: "This Month",
        week: "This Week"
    };

    /* FORMAT CURRENCY */

    function formatCurrency(amount) {
        return "₹" + Number(amount || 0).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });
    }

    /* LOAD ANALYTICS FROM DATABASE */

    async function loadAnalytics(period = "all") {

        try {

            if (updatedText) {
                updatedText.textContent = "Loading analytics...";
            }

            const response = await fetch(
                `${API_URL}?period=${encodeURIComponent(period)}`
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load analytics.");
            }

            currentData = data;

            updateStatistics(data);
            updateCharts(data);
            updateBusinessTable(data.businesses || []);

            if (updatedText) {
                updatedText.textContent =
                    "Showing data for " + periodNames[period];
            }

        } catch (error) {

            console.error("Analytics error:", error);

            if (updatedText) {
                updatedText.textContent = "Unable to load analytics.";
            }

            alert(error.message || "Unable to load analytics.");

        }
    }

    /* UPDATE STATISTICS */

    function updateStatistics(data) {

        totalRevenue.textContent = formatCurrency(data.revenue);
        totalOrders.textContent = data.orders;
        totalCustomers.textContent = data.customers;
        totalBusinesses.textContent = data.businessCount;

        approvedProducts.textContent = data.approvedProducts;
        pendingProducts.textContent = data.pendingProducts;

        approvedBusinesses.textContent = data.approvedBusinesses;
        pendingBusinesses.textContent = data.pendingBusinesses;

        resolvedComplaints.textContent = data.resolvedComplaints;
        pendingComplaints.textContent = data.pendingComplaints;
    }

    /* REVENUE CHART */

    function createRevenueChart(labels, values) {

        const canvas = document.getElementById("revenueChart");

        if (!canvas || typeof Chart === "undefined") {
            return;
        }

        if (revenueChart) {
            revenueChart.destroy();
        }

        revenueChart = new Chart(canvas, {

            type: "line",

            data: {
                labels: labels,

                datasets: [{
                    label: "Revenue",
                    data: values,
                    borderColor: "#a94f75",
                    backgroundColor: "rgba(207, 119, 154, 0.15)",
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: "#a94f75",
                    pointBorderColor: "#ffffff",
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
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
                        callbacks: {
                            label: function (context) {
                                return "Revenue: " +
                                    formatCurrency(context.raw);
                            }
                        }
                    }
                },

                scales: {

                    y: {
                        beginAtZero: true,

                        ticks: {
                            callback: function (value) {
                                return "₹" +
                                    Number(value).toLocaleString("en-IN");
                            },

                            font: { size: 10 },
                            color: "#907984"
                        },

                        grid: {
                            color: "#f4e5ec"
                        }
                    },

                    x: {
                        ticks: {
                            color: "#907984",
                            font: { size: 10 }
                        },

                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    /* ORDERS DOUGHNUT CHART */

    function createOrdersChart(statuses) {

        const canvas = document.getElementById("ordersChart");

        if (!canvas || typeof Chart === "undefined") {
            return;
        }

        if (ordersChart) {
            ordersChart.destroy();
        }

        const labels = Object.keys(statuses);
        const values = Object.values(statuses);

        ordersChart = new Chart(canvas, {

            type: "doughnut",

            data: {

                labels: labels,

                datasets: [{
                    data: values,

                    backgroundColor: [
                        "#e8a5bd",
                        "#c77a9a",
                        "#9c5877",
                        "#492638",
                        "#d8a2b7",
                        "#79536a",
                        "#b77d96"
                    ],

                    borderWidth: 3,
                    borderColor: "#ffffff",
                    hoverOffset: 7
                }]
            },

            options: {

                responsive: true,
                maintainAspectRatio: false,
                cutout: "65%",

                plugins: {

                    legend: {
                        position: "bottom",

                        labels: {
                            color: "#49323c",
                            padding: 15,
                            usePointStyle: true,
                            pointStyle: "circle",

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

    /* UPDATE CHARTS */

    function updateCharts(data) {

        createRevenueChart(
            data.revenueLabels || [],
            data.revenueValues || []
        );

        createOrdersChart(data.orderStatuses || {});
    }

    /* BUSINESS PERFORMANCE TABLE */

    function updateBusinessTable(businesses) {

        if (!businessTableBody) {
            return;
        }

        businessTableBody.innerHTML = "";

        if (businesses.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 3;
            cell.textContent = "No business performance data available.";
            cell.style.textAlign = "center";

            row.appendChild(cell);
            businessTableBody.appendChild(row);

            return;
        }

        businesses.forEach(function (business) {

            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = business.name;

            const ordersCell = document.createElement("td");
            ordersCell.textContent = business.orders;

            const revenueCell = document.createElement("td");
            revenueCell.textContent = formatCurrency(business.revenue);

            row.appendChild(nameCell);
            row.appendChild(ordersCell);
            row.appendChild(revenueCell);

            businessTableBody.appendChild(row);
        });
    }

    /* EXPORT CSV REPORT */

    function exportReport() {

        if (!currentData) {
            alert("Analytics data is not available yet.");
            return;
        }

        const data = currentData;
        const period = periodFilter.value;

        const rows = [

            ["StartupSakhi Analytics Report"],
            ["Report Period", periodNames[period]],
            [""],

            ["Platform Statistics"],
            ["Total Revenue", data.revenue],
            ["Total Orders", data.orders],
            ["Total Customers", data.customers],
            ["Total Businesses", data.businessCount],
            [""],

            ["Platform Summary"],
            ["Approved Products", data.approvedProducts],
            ["Pending Products", data.pendingProducts],
            ["Approved Businesses", data.approvedBusinesses],
            ["Pending Businesses", data.pendingBusinesses],
            ["Resolved Complaints", data.resolvedComplaints],
            ["Pending Complaints", data.pendingComplaints],
            [""],

            ["Business Performance"],
            ["Business Name", "Orders", "Revenue"]

        ];

        (data.businesses || []).forEach(function (business) {

            rows.push([
                business.name,
                business.orders,
                business.revenue
            ]);

        });

        const csvContent = rows.map(function (row) {

            return row.map(function (value) {

                const safeValue = String(value ?? "")
                    .replace(/"/g, '""');

                return '"' + safeValue + '"';

            }).join(",");

        }).join("\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const downloadLink = document.createElement("a");

        downloadLink.href = url;
        downloadLink.download =
            "StartupSakhi_Analytics_" + period + ".csv";

        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);

        URL.revokeObjectURL(url);
    }

    /* EVENT LISTENERS */

    if (periodFilter) {

        periodFilter.addEventListener("change", function () {
            loadAnalytics(this.value);
        });

    }

    if (exportButton) {
        exportButton.addEventListener("click", exportReport);
    }

    /* INITIAL LOAD */

    loadAnalytics(periodFilter ? periodFilter.value : "all");

});
