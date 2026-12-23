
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

    // Close sidebar after clicking a navigation link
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
    // PERFORMANCE CHART
    // Demo data - replace with backend data later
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
