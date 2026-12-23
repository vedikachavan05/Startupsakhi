
/* =====================================================
   STARTUPSAKHI — ANALYTICS JS
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    /* =========================================
       SAMPLE ANALYTICS DATA
       Replace with database data when connected.
    ========================================= */

    const analyticsData = {

        all: {
            revenue: 125000,
            orders: 156,
            customers: 120,
            businessCount: 24,

            approvedProducts: 45,
            pendingProducts: 8,
            approvedBusinesses: 18,
            pendingBusinesses: 6,
            resolvedComplaints: 12,
            pendingComplaints: 4,

            revenueLabels: [
                "July", "August", "September",
                "October", "November", "December"
            ],

            revenueValues: [
                12000, 18000, 15000,
                22000, 25000, 33000
            ],

            orderStatuses: {
                Pending: 18,
                Confirmed: 25,
                Shipped: 32,
                Delivered: 81
            },

            businesses: [
                {
                    name: "Sakhi Foods",
                    orders: 42,
                    revenue: 38000
                },
                {
                    name: "Crafts by Riya",
                    orders: 35,
                    revenue: 32000
                },
                {
                    name: "Organic Basket",
                    orders: 28,
                    revenue: 27000
                },
                {
                    name: "Thread Tales",
                    orders: 24,
                    revenue: 18000
                }
            ]
        },

        month: {
            revenue: 33000,
            orders: 42,
            customers: 38,
            businessCount: 24,

            approvedProducts: 45,
            pendingProducts: 8,
            approvedBusinesses: 18,
            pendingBusinesses: 6,
            resolvedComplaints: 5,
            pendingComplaints: 2,

            revenueLabels: [
                "Week 1", "Week 2", "Week 3", "Week 4"
            ],

            revenueValues: [
                6000, 8000, 9000, 10000
            ],

            orderStatuses: {
                Pending: 6,
                Confirmed: 8,
                Shipped: 10,
                Delivered: 18
            },

            businesses: [
                {
                    name: "Sakhi Foods",
                    orders: 13,
                    revenue: 11000
                },
                {
                    name: "Crafts by Riya",
                    orders: 11,
                    revenue: 9000
                },
                {
                    name: "Organic Basket",
                    orders: 10,
                    revenue: 8000
                },
                {
                    name: "Thread Tales",
                    orders: 8,
                    revenue: 5000
                }
            ]
        },

        week: {
            revenue: 10000,
            orders: 12,
            customers: 10,
            businessCount: 24,

            approvedProducts: 45,
            pendingProducts: 8,
            approvedBusinesses: 18,
            pendingBusinesses: 6,
            resolvedComplaints: 2,
            pendingComplaints: 1,

            revenueLabels: [
                "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"
            ],

            revenueValues: [
                1000, 1200, 1800, 1300, 1500, 1700, 1500
            ],

            orderStatuses: {
                Pending: 2,
                Confirmed: 3,
                Shipped: 2,
                Delivered: 5
            },

            businesses: [
                {
                    name: "Sakhi Foods",
                    orders: 4,
                    revenue: 4000
                },
                {
                    name: "Crafts by Riya",
                    orders: 3,
                    revenue: 2500
                },
                {
                    name: "Organic Basket",
                    orders: 3,
                    revenue: 2000
                },
                {
                    name: "Thread Tales",
                    orders: 2,
                    revenue: 1500
                }
            ]
        }

    };


    /* =========================================
       GET HTML ELEMENTS
    ========================================= */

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


    /* =========================================
       FORMAT CURRENCY
    ========================================= */

    function formatCurrency(amount) {
        return "₹" + Number(amount).toLocaleString("en-IN");
    }


    /* =========================================
       CHART VARIABLES
    ========================================= */

    let revenueChart = null;
    let ordersChart = null;


    /* =========================================
       CREATE REVENUE CHART
    ========================================= */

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

                            font: {
                                size: 10
                            },

                            color: "#907984"
                        },

                        grid: {
                            color: "#f4e5ec"
                        }
                    },

                    x: {
                        ticks: {
                            color: "#907984",
                            font: {
                                size: 10
                            }
                        },

                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }


    /* =========================================
       CREATE ORDERS DOUGHNUT CHART
    ========================================= */

    function createOrdersChart(statuses) {

        const canvas = document.getElementById("ordersChart");

        if (!canvas || typeof Chart === "undefined") {
            return;
        }

        if (ordersChart) {
            ordersChart.destroy();
        }

        ordersChart = new Chart(canvas, {

            type: "doughnut",

            data: {

                labels: Object.keys(statuses),

                datasets: [{
                    data: Object.values(statuses),

                    backgroundColor: [
                        "#e8a5bd",
                        "#c77a9a",
                        "#9c5877",
                        "#492638"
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


    /* =========================================
       UPDATE BUSINESS PERFORMANCE TABLE
    ========================================= */

    function updateBusinessTable(businesses) {

        if (!businessTableBody) {
            return;
        }

        businessTableBody.innerHTML = "";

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


    /* =========================================
       UPDATE ANALYTICS DASHBOARD
    ========================================= */

    function updateAnalytics(period) {

        const data = analyticsData[period];

        if (!data) {
            return;
        }

        // Main statistics

        totalRevenue.textContent = formatCurrency(data.revenue);
        totalOrders.textContent = data.orders;
        totalCustomers.textContent = data.customers;
        totalBusinesses.textContent = data.businessCount;

        // Platform summary

        approvedProducts.textContent = data.approvedProducts;
        pendingProducts.textContent = data.pendingProducts;

        approvedBusinesses.textContent = data.approvedBusinesses;
        pendingBusinesses.textContent = data.pendingBusinesses;

        resolvedComplaints.textContent = data.resolvedComplaints;
        pendingComplaints.textContent = data.pendingComplaints;

        // Charts

        createRevenueChart(
            data.revenueLabels,
            data.revenueValues
        );

        createOrdersChart(data.orderStatuses);

        // Business table

        updateBusinessTable(data.businesses);

        // Period information

        const periodNames = {
            all: "All Time",
            month: "This Month",
            week: "This Week"
        };

        if (updatedText) {
            updatedText.textContent =
                "Showing data for " + periodNames[period];
        }
    }


    /* =========================================
       PERIOD FILTER
    ========================================= */

    if (periodFilter) {

        periodFilter.addEventListener("change", function () {
            updateAnalytics(this.value);
        });
    }


    /* =========================================
       EXPORT ANALYTICS REPORT
    ========================================= */

    if (exportButton) {

        exportButton.addEventListener("click", function () {

            const period = periodFilter ? periodFilter.value : "all";
            const data = analyticsData[period];

            if (!data) {
                return;
            }

            const rows = [

                ["StartupSakhi Analytics Report"],
                ["Report Period", period],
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

            data.businesses.forEach(function (business) {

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

        });
    }


    /* =========================================
       INITIAL DASHBOARD LOAD
    ========================================= */

    updateAnalytics("all");

});
