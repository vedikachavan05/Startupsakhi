
document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // MOBILE SIDEBAR
    // =====================================

    const menuToggle = document.getElementById("menuToggle");
    const adminSidebar = document.getElementById("adminSidebar");

    if (menuToggle && adminSidebar) {
        menuToggle.addEventListener("click", function () {
            adminSidebar.classList.toggle("active");

            const isOpen = adminSidebar.classList.contains("active");
            menuToggle.setAttribute("aria-expanded", isOpen);
        });
    }

    const sidebarLinks = document.querySelectorAll(".admin-sidebar a");

    sidebarLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            if (adminSidebar) {
                adminSidebar.classList.remove("active");
            }

            if (menuToggle) {
                menuToggle.setAttribute("aria-expanded", "false");
            }
        });
    });


    // =====================================
    // MANAGE USERS SUBMENU
    // =====================================

    const usersMenuToggle = document.getElementById("usersMenuToggle");
    const usersGroup = document.getElementById("usersGroup");
    const usersSubmenu = document.getElementById("usersSubmenu");

    if (usersMenuToggle && usersGroup && usersSubmenu) {
        usersMenuToggle.addEventListener("click", function () {
            usersGroup.classList.toggle("open");

            const isOpen = usersGroup.classList.contains("open");

            usersMenuToggle.setAttribute("aria-expanded", isOpen);
            usersSubmenu.hidden = !isOpen;
        });
    }


    // =====================================
    // CURRENT DATE
    // =====================================

    const currentDate = document.getElementById("currentDate");

    if (currentDate) {
        const today = new Date();

        currentDate.textContent = today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }


    // =====================================
    // ADMIN DASHBOARD STATISTICS
    // =====================================

    async function loadDashboardStats() {

        try {
            const response = await fetch(
                "/store/admin/dashboard/stats/",
                {
                    method: "GET",
                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load dashboard statistics.");
            }

            const totalUsers = document.getElementById("totalUsers");
            const totalSellers = document.getElementById("totalSellers");
            const totalOrders = document.getElementById("totalOrders");
            const totalRevenue = document.getElementById("totalRevenue");

            if (totalUsers) {
                totalUsers.textContent = Number(data.total_users).toLocaleString("en-IN");
            }

            if (totalSellers) {
                totalSellers.textContent = Number(data.total_sellers).toLocaleString("en-IN");
            }

            if (totalOrders) {
                totalOrders.textContent = Number(data.total_orders).toLocaleString("en-IN");
            }

            if (totalRevenue) {
                totalRevenue.textContent = "₹" +
                    Number(data.total_revenue).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    });
            }

        } catch (error) {
            console.error("Dashboard statistics error:", error);
        }
    }

    loadDashboardStats();


    
    // =====================================
    // RECENT ORDERS — BACKEND CONNECTED
    // =====================================

    async function loadRecentOrders() {

        const tableBody = document.getElementById("recentOrdersTableBody");

        if (!tableBody) return;

        try {

            const response = await fetch("/store/admin/orders/", {
                method: "GET",
                credentials: "same-origin"
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load recent orders.");
            }

            tableBody.innerHTML = "";

            const recentOrders = (data.orders || []).slice(0, 4);

            if (recentOrders.length === 0) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="6" style="text-align:center; padding:25px;">
                            No orders found.
                        </td>
                    </tr>
                `;
                return;
            }

            recentOrders.forEach(function (order) {

                const orderId = String(order.order_number || order.id);

                const amount = Number(order.amount || 0).toLocaleString("en-IN", {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2
                });

                const status = String(order.status || "New");

                let statusClass = "pending";

                if (["Accepted", "Processing"].includes(status)) {
                    statusClass = "processing";
                } else if (["Shipped", "Ready to Ship"].includes(status)) {
                    statusClass = "shipped";
                } else if (status === "Delivered") {
                    statusClass = "delivered";
                } else if (status === "Cancelled") {
                    statusClass = "cancelled";
                }

                const row = document.createElement("tr");

                const values = [
                    "#" + orderId,
                    order.customer_name || "—",
                    order.seller_name || "—",
                    order.order_date || "—",
                    "₹" + amount
                ];

                values.forEach(function (value) {
                    const cell = document.createElement("td");
                    cell.textContent = value;
                    row.appendChild(cell);
                });

                const statusCell = document.createElement("td");
                const statusBadge = document.createElement("span");

                statusBadge.className = "admin-status " + statusClass;
                statusBadge.textContent = status;

                statusCell.appendChild(statusBadge);
                row.appendChild(statusCell);

                tableBody.appendChild(row);

            });

        } catch (error) {

            console.error("Recent orders error:", error);

            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align:center; padding:25px;">
                        Unable to load recent orders.
                    </td>
                </tr>
            `;
        }
    }

    loadRecentOrders();

    // =====================================
    // PERFORMANCE CHART
    // Temporary demo data — backend integration next
    // =====================================

    const performancePeriod = document.getElementById("performancePeriod");
    const chartBars = document.querySelectorAll("#adminChart .bar");

    const chartData = {
        weekly: [45, 65, 55, 80, 60, 90, 72],
        monthly: [55, 70, 48, 85, 65, 95, 78],
        yearly: [35, 50, 65, 55, 75, 85, 95]
    };

    function updateChart(period) {

        if (!chartBars.length) return;

        const values = chartData[period] || chartData.weekly;

        chartBars.forEach(function (bar, index) {
            if (values[index] !== undefined) {
                bar.style.height = values[index] + "%";
            }
        });
    }

    if (performancePeriod) {
        updateChart(performancePeriod.value);

        performancePeriod.addEventListener("change", function () {
            updateChart(this.value);
        });
    }

});
