
/* =====================================================
   STARTUPSAKHI — SELLER EARNINGS JAVASCRIPT
   Django Backend Connected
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


    // 2. PRODUCTS SUBMENU

    const productsMenuToggle =
        document.getElementById("productsMenuToggle");

    if (productsMenuToggle) {
        productsMenuToggle.addEventListener("click", () => {
            const navGroup = productsMenuToggle.closest(".nav-group");
            const isOpen = navGroup.classList.toggle("open");

            productsMenuToggle.setAttribute("aria-expanded", isOpen);
        });
    }


    // 3. ELEMENTS

    const totalEarnings = document.getElementById("totalEarnings");
    const monthlyEarnings = document.getElementById("monthlyEarnings");
    const pendingPayments = document.getElementById("pendingPayments");
    const receivedPayments = document.getElementById("receivedPayments");

    const chartCanvas = document.getElementById("earningsChart");
    const chartYear = document.getElementById("chartYear");

    const paymentTableBody =
        document.getElementById("paymentTableBody");

    const paymentSearch =
        document.getElementById("paymentSearch");

    const paymentFilter =
        document.getElementById("paymentFilter");

    const noResults =
        document.getElementById("noResults");

    const downloadReport =
        document.getElementById("downloadReport");


    // 4. VARIABLES

    let earningsChart = null;
    let allPayments = [];
    let chartData = [];

    const months = [
        "Jan", "Feb", "Mar", "Apr",
        "May", "Jun", "Jul", "Aug",
        "Sep", "Oct", "Nov", "Dec"
    ];


    // 5. FORMAT CURRENCY

    function formatCurrency(amount) {
        return "₹" + Number(amount || 0).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });
    }


    // 6. LOAD EARNINGS FROM DJANGO

    async function loadEarnings() {

        try {

            const response = await fetch(
                "/store/seller/earnings/get/",
                {
                    method: "GET",
                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to load earnings."
                );
            }

            // SUMMARY

            const summary = data.summary || {};

            if (totalEarnings) {
                totalEarnings.textContent =
                    formatCurrency(summary.total_earnings);
            }

            if (monthlyEarnings) {
                monthlyEarnings.textContent =
                    formatCurrency(summary.monthly_earnings);
            }

            if (pendingPayments) {
                pendingPayments.textContent =
                    formatCurrency(summary.pending_payments);
            }

            if (receivedPayments) {
                receivedPayments.textContent =
                    formatCurrency(summary.received_payments);
            }


            // PAYMENT HISTORY

            allPayments = Array.isArray(data.payments)
                ? data.payments
                : [];

            renderPayments();


            // CHART DATA

            chartData = Array.isArray(data.chart)
                ? data.chart
                : [];

            if (chartYear) {
                createEarningsChart(chartYear.value);
            }

        } catch (error) {

            console.error("Earnings loading error:", error);

            if (paymentTableBody) {
                paymentTableBody.innerHTML = "";
            }

            if (noResults) {
                noResults.textContent =
                    "Unable to load payment records.";
                noResults.style.display = "block";
            }

        }
    }


    // 7. REVENUE CHART

    function createEarningsChart(year) {

        if (!chartCanvas || typeof Chart === "undefined") {
            return;
        }

        if (earningsChart) {
            earningsChart.destroy();
        }

        const yearData = months.map(month => {

            const entry = chartData.find(item =>
                Number(item.year) === Number(year) &&
                item.month === month
            );

            return entry ? Number(entry.amount) : 0;

        });

        earningsChart = new Chart(chartCanvas, {

            type: "bar",

            data: {
                labels: months,

                datasets: [{
                    label: "Monthly Earnings (₹)",
                    data: yearData,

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
                                return " Earnings: " +
                                    formatCurrency(context.parsed.y);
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
                                return formatCurrency(value);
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

    if (chartYear) {
        chartYear.addEventListener("change", () => {
            createEarningsChart(chartYear.value);
        });
    }


    // 8. PAYMENT HISTORY TABLE

    function renderPayments() {

        if (!paymentTableBody) return;

        paymentTableBody.innerHTML = "";

        const searchValue = paymentSearch
            ? paymentSearch.value.toLowerCase().trim()
            : "";

        const filterValue = paymentFilter
            ? paymentFilter.value.toLowerCase()
            : "all";

        const filteredPayments = allPayments.filter(payment => {

            const searchableText = [
                payment.transaction_id,
                payment.date,
                payment.order_id,
                payment.amount,
                payment.payment_method,
                payment.status
            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(searchValue);

            const matchesFilter =
                filterValue === "all" ||
                payment.status.toLowerCase() === filterValue;

            return matchesSearch && matchesFilter;

        });


        filteredPayments.forEach(payment => {

            const row = document.createElement("tr");

            row.dataset.status = payment.status.toLowerCase();

            const values = [
                payment.transaction_id || "Not generated",
                payment.date || "-",
                payment.order_id || "-",
                formatCurrency(payment.amount),
                payment.payment_method || "-",
                payment.status || "Pending"
            ];

            values.forEach(value => {

                const cell = document.createElement("td");
                cell.textContent = value;

                row.appendChild(cell);

            });

            paymentTableBody.appendChild(row);

        });


        if (noResults) {

            noResults.textContent = "No payment records found.";

            noResults.style.display =
                filteredPayments.length === 0 ? "block" : "none";

        }

    }


    if (paymentSearch) {
        paymentSearch.addEventListener("input", renderPayments);
    }

    if (paymentFilter) {
        paymentFilter.addEventListener("change", renderPayments);
    }


    // 9. DOWNLOAD PAYMENT REPORT

    if (downloadReport) {

        downloadReport.addEventListener("click", () => {

            const headers = [
                "Transaction ID",
                "Date",
                "Order ID",
                "Amount",
                "Payment Method",
                "Payment Status"
            ];

            const rows = allPayments.map(payment => [
                payment.transaction_id || "",
                payment.date || "",
                payment.order_id || "",
                payment.amount || "0",
                payment.payment_method || "",
                payment.status || ""
            ]);

            const csvContent = [
                headers,
                ...rows
            ].map(row =>
                row.map(value =>
                    '"' + String(value).replace(/"/g, '""') + '"'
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


    // 10. INITIALIZE

    loadEarnings();

});
